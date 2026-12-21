use mc_launcher_core::core::version::Library;

// mc-launcher-core appends Fabric's libraries after vanilla. Fabric rejects
// duplicate ASM classes before loading mods. Keep the loader's unconditional replacement
// while preserving platform rules, native classifiers and unrelated ordering.
pub(super) fn prefer_loader_libraries(libraries: &mut Vec<Library>) {
    let mut seen = std::collections::HashSet::new();
    libraries.reverse();
    libraries.retain(|lib| {
        if !lib.rules.is_empty() || lib.natives.is_some() {
            return true;
        }
        let mut parts = lib.name.split(':');
        match (parts.next(), parts.next(), parts.next(), parts.next()) {
            (Some(group @ ("org.ow2.asm" | "net.fabricmc")), Some(artifact), Some(_), None) => {
                seen.insert((group.to_owned(), artifact.to_owned()))
            }
            _ => true,
        }
    });
    libraries.reverse();
}

#[derive(Default)]
pub(super) struct Diagnosis(Option<(u8, &'static str)>);

impl Diagnosis {
    // Only fixed text reaches notifications, crash history and shared summaries.
    pub(super) fn observe(&mut self, line: &str) {
        let evidence = if line.contains("duplicate ASM classes found on classpath") {
            (5, "Fabric found duplicate ASM libraries. Check custom Java arguments and repair the instance.")
        } else if line.contains("Could not reserve enough space")
            || line.contains("Invalid maximum heap size")
        {
            (4, "Java couldn't reserve memory. Lower this instance's RAM allocation and close other apps.")
        } else if line.contains("OutOfMemoryError: Java heap space") {
            (4, "Minecraft ran out of heap memory. Increase the instance's RAM allocation if available.")
        } else if line.contains("UnsupportedClassVersionError") {
            (4, "The selected Java version cannot load a game or mod class. Check Java and mod versions in the instance settings.")
        } else if line.contains("Incompatible mods found")
            || line.contains("Some of your mods are incompatible")
        {
            (3, "Fabric found incompatible mods. Check the instance health report and Logs for the required versions.")
        } else if line.contains("GLFW error 65542")
            || line.contains("does not appear to support OpenGL")
        {
            (3, "Minecraft couldn't initialize OpenGL. Check the graphics driver and GPU selection.")
        } else if line.contains("MixinApplyError")
            || line.contains("Mixin transformation of") && line.contains("failed")
        {
            (2, "A mod failed to apply a mixin. Check Logs for the affected mod and its supported versions.")
        } else if line.contains("NoClassDefFoundError")
            || line.contains("Caused by: java.lang.ClassNotFoundException")
        {
            (1, "A Java class couldn't be loaded. Check Logs for missing libraries or mod dependencies.")
        } else {
            return;
        };
        if self.0.is_none_or(|old| old.0 < evidence.0) {
            self.0 = Some(evidence);
        }
    }

    pub(super) fn message(&self, ready: bool, code: Option<i32>) -> String {
        let stage = if ready {
            "Minecraft crashed"
        } else {
            "Minecraft couldn't start"
        };
        let hint = self.0.map(|e| e.1).unwrap_or(
            "Open Logs for details. Use Share crash details to review the report before sharing.",
        );
        let code = code.map_or_else(|| "unknown".to_string(), |value| value.to_string());
        format!("{stage}. {hint} (exit code {code})")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn merged_classpath_has_one_loader_copy_even_when_versions_match() {
        use mc_launcher_core::core::{classpath::classpath_entries, version::VersionJson};
        for parent in ["9.6", "9.9"] {
            let profile = |version: &str| VersionJson {
                libraries: serde_json::from_value(serde_json::json!([{
                    "name": format!("org.ow2.asm:asm:{version}")
                }]))
                .unwrap(),
                ..Default::default()
            };
            let mut merged = profile(parent).merge_child(&profile("9.9"));
            prefer_loader_libraries(&mut merged.libraries);
            let paths = classpath_entries(&merged, "test").unwrap();
            assert_eq!(paths.len(), 1);
            assert!(paths[0].ends_with("asm-9.9.jar"));
        }
    }

    #[test]
    fn loader_wins_without_changing_classifiers_or_other_libraries() {
        let mut libs: Vec<Library> = serde_json::from_value(serde_json::json!([
            {"name":"org.ow2.asm:asm:9.6"},
            {"name":"org.lwjgl:lwjgl:3:natives-windows"},
            {"name":"org.lwjgl:lwjgl:3:natives-linux"},
            {"name":"org.ow2.asm:asm:9.9"},
            {"name":"org.ow2.asm:asm-tree:9.9"},
            {"name":"org.ow2.asm:asm:10","rules":[{"action":"allow"}]}
        ]))
        .unwrap();
        prefer_loader_libraries(&mut libs);
        assert_eq!(libs.len(), 5);
        assert_eq!(libs[2].name, "org.ow2.asm:asm:9.9");
        let names: Vec<_> = libs.iter().map(|l| l.name.clone()).collect();
        prefer_loader_libraries(&mut libs);
        assert_eq!(
            names,
            libs.iter().map(|l| l.name.clone()).collect::<Vec<_>>()
        );
    }

    #[test]
    fn strongest_evidence_wins_and_never_echoes_input() {
        let mut d = Diagnosis::default();
        assert!(d.message(false, Some(1)).contains("Open Logs"));
        d.observe("Incompatible mods found! private-data");
        d.observe("ClassNotFoundException private-data");
        let message = d.message(false, Some(1));
        assert!(message.contains("incompatible mods") && message.contains("exit code 1"));
        assert!(!message.contains("private-data"));
        d.observe("java.lang.OutOfMemoryError: Java heap space");
        assert!(d.message(true, None).contains("Increase"));
        let mut reserve = Diagnosis::default();
        reserve.observe("Could not reserve enough space for object heap");
        assert!(reserve.message(false, Some(1)).contains("Lower"));
    }
}
