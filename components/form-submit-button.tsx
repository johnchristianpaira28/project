"use client";

import {useFormStatus} from "react-dom";

type Props={
  label:string;
  pendingLabel?:string;
  className?:string;
  disabled?:boolean;
};

export function FormSubmitButton({label,pendingLabel="Please wait...",className="",disabled=false}:Props){
  const {pending}=useFormStatus();
  return (
    <button type="submit" disabled={disabled||pending} aria-busy={pending} className={className+" inline-flex items-center justify-center gap-2 disabled:cursor-wait disabled:opacity-70"}>
      {pending&&<span aria-hidden="true" className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"/>}
      {pending?pendingLabel:label}
    </button>
  );
}
