export default function UsersLoading(){
 return <div className="space-y-5 animate-pulse" aria-label="Loading User Management">
  <div className="rounded-lg border border-slate-200 bg-white p-5">
   <div className="mb-5 h-5 w-52 rounded bg-slate-200"/>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({length:4},(_,i)=><div key={i} className="h-[42px] rounded-md bg-slate-100"/>)}</div>
   <div className="mt-4 h-10 w-44 rounded-md bg-slate-200"/>
  </div>
  <div className="rounded-lg border border-slate-200 bg-white p-5">
   <div className="mb-5 h-5 w-64 rounded bg-slate-200"/>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="h-[42px] rounded-md bg-slate-100"/>)}</div>
  </div>
  <div className="h-6 w-56 rounded bg-slate-200"/>
  <div className="h-72 rounded-lg border border-slate-200 bg-white"/>
 </div>;
}
