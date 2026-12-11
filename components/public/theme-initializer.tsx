"use client";
import {useLayoutEffect} from "react";

// IV-WEB-003 P01: applies the theme before the first client paint so there is
// no flash and no hydration mismatch. Light is the unconditional first-visit
// default; the operating-system preference is never the theme selector. The
// inline script in app/layout.tsx attempts the same before hydration; this
// component re-applies it after React 19 hydration resets unknown html
// attributes, which is what the browser paints from.
export function ThemeInitializer(){
 const KEY="iv-theme";
 useLayoutEffect(()=>{
  const root=document.documentElement;
  let stored:string|null=null;
  try{stored=localStorage.getItem(KEY);}catch{}
  root.dataset.theme=(stored==="light"||stored==="dark")?stored:"light";
 },[]);
 return null;
}
