fn main() {
    use sha2::{Digest, Sha256};

    println!("cargo:rerun-if-env-changed=BLOOM_BACKEND_URL");
    println!("cargo:rerun-if-env-changed=BLOOM_COSMETICS_ENABLED");
    println!("cargo:rerun-if-changed=icons/icon.ico");
    println!("cargo:rerun-if-changed=icons/icon.png");
    println!("cargo:rerun-if-changed=icons/icon.icns");
    let enabled = std::env::var("BLOOM_COSMETICS_ENABLED").as_deref() != Ok("false");
    let release = std::env::var("PROFILE").as_deref() == Ok("release");
    let mut code = String::from("const BUNDLES: &[(&str, &str, &[u8], &str)] = &[\n");
    for version in ["1.21.11", "26.1", "26.2", "26.3", "26.4"] {
        let filename = format!("bloom-cosmetics-{version}.jar");
        let jar = std::path::PathBuf::from("resources").join(&filename);
        let checksum = jar.with_extension("sha256");
        println!("cargo:rerun-if-changed={}", jar.display());
        println!("cargo:rerun-if-changed={}", checksum.display());
        if jar.exists() {
            let hash = std::fs::read_to_string(checksum).expect("Run npm run build:cosmetics");
            let actual = format!("{:x}", Sha256::digest(std::fs::read(&jar).unwrap()));
            assert_eq!(
                actual,
                hash.trim(),
                "Cosmetics checksum mismatch for {version}"
            );
            code.push_str(&format!(
                "({version:?}, {filename:?}, include_bytes!({:?}), {:?}),\n",
                jar.canonicalize().unwrap(),
                hash.trim()
            ));
        } else {
            assert!(
                !(enabled && release),
                "Missing cosmetics renderer for {version}; run npm run build:cosmetics"
            );
            println!("cargo:warning=Missing cosmetics renderer for {version}; run npm run build:cosmetics");
        }
    }
    code.push_str("];\n");
    let animation = std::path::Path::new("resources/player-animation-library.jar");
    println!("cargo:rerun-if-changed={}", animation.display());
    if animation.exists() {
        let checksum = format!("{:x}", Sha256::digest(std::fs::read(animation).unwrap()));
        assert_eq!(checksum, "22cdff52da8655583c4e1b01cc645c7a5945b54c45f2d60c91b490ce509c9c0d");
        code.push_str(&format!("const ANIMATION: &[u8] = include_bytes!({:?});\n", animation.canonicalize().unwrap()));
    } else {
        assert!(!(enabled && release), "Run npm run build:cosmetics for Player Animation Library");
        code.push_str("const ANIMATION: &[u8] = &[];\n");
    }
    std::fs::write(
        std::path::Path::new(&std::env::var("OUT_DIR").unwrap()).join("cosmetics_bundle.rs"),
        code,
    )
    .unwrap();
    println!("cargo:rerun-if-changed=../dist/client-mode.json");
    let manifest = match std::fs::read_to_string("../dist/client-mode.json") {
        Ok(text) => text,
        Err(_) if !release => String::new(),
        Err(_) => panic!("Build the optional Client package with npm run build first"),
    };
    std::fs::write(std::path::Path::new(&std::env::var("OUT_DIR").unwrap())
        .join("client-mode.json"), manifest).unwrap();
    tauri_build::build()
}
