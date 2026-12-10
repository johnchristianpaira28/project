"use client";

import {useEffect,useState} from "react";
import {Armchair} from "lucide-react";

const FALLBACK_IMAGES:Record<string,string>={
  beds:"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
  chairs:"https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=85",
  desks:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
  sofas:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85",
  storage:"https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1200&q=85",
  tables:"https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=1200&q=85",
};

function fallbackFor(category:string){
  return FALLBACK_IMAGES[category.trim().toLowerCase()]??FALLBACK_IMAGES.chairs;
}

export function ProductImage({src,alt,category,className=""}:{src:string|null|undefined;alt:string;category:string;className?:string}){
  const fallback=fallbackFor(category);
  const [currentSrc,setCurrentSrc]=useState(src||fallback);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{setCurrentSrc(src||fallback);setFailed(false);},[src,fallback]);
  if(failed)return <div className={"flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 "+className}><Armchair size={54} strokeWidth={1.2}/><span className="mt-2 text-[10px] font-semibold uppercase tracking-widest">P-Retail Furniture</span></div>;
  return <img src={currentSrc} alt={alt} loading="lazy" onError={()=>{if(currentSrc!==fallback)setCurrentSrc(fallback);else setFailed(true);}} className={className}/>;
}
