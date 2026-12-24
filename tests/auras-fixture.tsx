
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Locker} from '/src/components/Locker'
import "/src/components/winter-launch-scene.css";
import "/src/styles.css";
import "/src/components/cosmetic-preview.css";
import "/src/components/toggle-feedback.css";
import "/src/components/instance-controls.css";
import "/src/themes/light.css";
import "/src/components/dropdowns.css";
import "/src/components/interface-details.css";
import "/src/components/sidebar-navigation.css";
import "/src/components/interface-depth.css";
import "/src/components/account-depth.css";
import "/src/components/ceramic-actions.css";
import "/src/components/desktop-redesign.css";
import "/src/components/launcher-controls.css";
import "/src/components/account-island.css";
import "/src/components/instance-creation.css";
import "/src/components/desktop-surfaces.css";
import "/src/components/wallpaper.css";
import "/src/components/settings-pages.css";
import "/src/components/instance-settings-panel.css";
import "/src/components/settings-appearance.css";
import "/src/components/control-focus.css";
import "/src/components/switch-motion.css";
import '/src/components/client/client-home.css'
const client=location.search.includes('client')
function App(){
 const [section,select]=useState('Shop')
 window.select=select
 return <div className="app-shell desktop-redesign" data-client-frame={client || undefined} style={{display:"block",height:"100vh"}}><main style={{height:'100vh',display:'flex',flexDirection:'column',padding:14}} className={client?'client-page':'launcher-page'}>
 <Locker section={section} onSection={select} profile={{id:'fixture',name:'Preview'}} motion={true} onNotify={console.log}
 onPartnerTarget={()=>{}} onBackToPlay={client?()=>{}:undefined} onSignIn={()=>{}}/>
 </main></div>
}
createRoot(document.getElementById('root')).render(<App/>)
