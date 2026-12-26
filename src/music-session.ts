// The Media Session belongs to the entire page. Never clear a newer player's metadata.
export class RadioControls {
  private metadata?: MediaMetadata;
  private actions: MediaSessionAction[] = [];

  start(title:string, play:()=>void, pause:()=>void, stop:()=>void){
    this.clear();
    try {
      const session=navigator.mediaSession;
      if(!session || typeof MediaMetadata==="undefined")return;
      session.metadata=new MediaMetadata({title,artist:"LEDVANCE Music Studio"});
      this.metadata=session.metadata;
      const owner=this.metadata;
      for(const action of ["play","pause","stop"] as const){
        try {
          session.setActionHandler(action,()=>{
            if(this.metadata===owner && session.metadata===owner)({play,pause,stop})[action]();
          });
          this.actions.push(action);
        } catch { /* Some WebViews implement only a subset. */ }
      }
      session.playbackState="playing";
    } catch { /* Optional OS controls must never interrupt the audio element. */ }
  }

  pause(){
    try {
      if(this.metadata && navigator.mediaSession.metadata===this.metadata)
        navigator.mediaSession.playbackState="paused";
    } catch { /* Unsupported playback state. */ }
  }

  clear(){
    const owner=this.metadata, actions=this.actions;
    this.metadata=undefined;
    this.actions=[];
    if(!owner)return;
    try {
      const session=navigator.mediaSession;
      if(session.metadata!==owner)return;
      for(const action of actions){
        try { session.setActionHandler(action,null); } catch { /* Unsupported action. */ }
      }
      session.metadata=null;
      session.playbackState="none";
    } catch { /* The host may have disposed the media session. */ }
  }
}
