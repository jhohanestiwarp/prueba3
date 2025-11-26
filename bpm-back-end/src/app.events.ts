import { EventManager } from "@apap/event-manager";


const eventManager = new EventManager({
  url: process.env.EVENT_MNG_URL,
  application: "BPM-BACK-END-NEST",
});

  

export class Events {
  
  public listener(events,fn){
    if(events.active){
      console.log("escuchando")
      eventManager.on(events.response.loginResponse.eventMng, fn);
    
    }
  }

}


