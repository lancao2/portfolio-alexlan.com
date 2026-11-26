"use client";

import { DesktopIcon } from "./DesktopIcon";
import dynamic from "next/dynamic";
import { useOS } from "@/contexts/OSContext";
import { AboutSite } from "./apps/AboutSite";
import { Launchpad } from "./Launchpad";

const Finder = dynamic(() => import("./apps/Finder").then(m => m.Finder));
const Preferences = dynamic(() => import("./apps/Preferences").then(m => m.Preferences));
const Contacts = dynamic(() => import("./apps/Contacts").then(m => m.Contacts));
const Messages = dynamic(() => import("./apps/Messages").then(m => m.Messages));
const Spotify = dynamic(() => import("./apps/Spotify").then(m => m.Spotify));
const Terminal = dynamic(() => import("./apps/Terminal").then(m => m.Terminal));
const Natuhair = dynamic(() => import("./apps/Natuhair").then(m => m.Natuhair));
const Stache = dynamic(() => import("./apps/Stache").then(m => m.Stache));
const Safari = dynamic(() => import("./apps/Safari").then(m => m.Safari));
const HolyStreaks = dynamic(() => import("./apps/HolyStreaks").then(m => m.HolyStreaks));
const Resume = dynamic(() => import("./apps/Resume").then(m => m.Resume));

export function DesktopEnvironment() {
  const { focusApp, openApp, openApps } = useOS();

  const desktopItems = [
    { 
      id: "resume", 
      label: "Currículo.pdf", 
      iconSrc: "https://upload.wikimedia.org/wikipedia/commons/8/87/PDF_file_icon.svg", 
      action: () => openApp("resume") 
    },
    { 
      id: "linkedin", 
      label: "LinkedIn", 
      iconSrc: "https://upload.wikimedia.org/wikipedia/commons/c/ca/LinkedIn_logo_initials.png", 
      action: () => window.open("https://linkedin.com/in/alexlancao", "_blank") 
    },
    { 
      id: "github", 
      label: "GitHub", 
      iconSrc: "https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg", 
      action: () => window.open("https://github.com/lancao2", "_blank") 
    },
    { 
      id: "whatsapp", 
      label: "WhatsApp", 
      iconSrc: "https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg", 
      action: () => window.open("https://wa.me/5521969449955", "_blank") 
    },
  ];

  const handleBackgroundClick = () => {
    document.dispatchEvent(new CustomEvent("desktop-click"));
    focusApp(null);
  };

  return (
    <div className="w-full h-full p-4 relative flex flex-col gap-4 flex-wrap content-start" onClick={handleBackgroundClick}>
      {desktopItems.map((item) => (
        <DesktopIcon
          key={item.id}
          id={item.id}
          label={item.label}
          iconSrc={item.iconSrc}
          onDoubleClick={item.action} 
        />
      ))}
      
      {openApps.includes("finder") && <Finder />}
      <AboutSite />
      {openApps.includes("preferences") && <Preferences />}
      {openApps.includes("contacts") && <Contacts />}
      {openApps.includes("messages") && <Messages />}
      {openApps.includes("spotify") && <Spotify />}
      {openApps.includes("terminal") && <Terminal />}
      {openApps.includes("natuhair") && <Natuhair />}
      {openApps.includes("stache") && <Stache />}
      {openApps.includes("safari") && <Safari />}
      {openApps.includes("holystreaks") && <HolyStreaks />}
      {openApps.includes("resume") && <Resume />}
      
      <Launchpad />
    </div>
  );
}
