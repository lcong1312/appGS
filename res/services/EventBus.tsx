
type EventBusKey =  string;

class EventBus {
  private eventListeners: any;
  private static instance: any;

  public static getInstance(): EventBus {
    if (typeof EventBus.instance === 'object') {
      return EventBus.instance;
    }
    return new EventBus();
  }

  public constructor() {
    if (typeof EventBus.instance === 'object') {
      return EventBus.instance;
    }
    EventBus.instance = this;
    this.eventListeners = {};
  }

  public fireEvent(eventName: EventBusKey, data = {}) {
    const listeners = this.eventListeners[eventName];
    if (Array.isArray(listeners)) {
      listeners.map(listener => {
        if (typeof listener === 'function') {
          listener(data);
        }
      });
    }
  }

  public addListener(eventName: EventBusKey, listener: Function) {
    const listeners = this.eventListeners[eventName];
    if (Array.isArray(listeners)) {
      listeners.push(listener);
    } else {
      this.eventListeners[eventName] = [listener];
    }
  }

  public removeListener(listener: Function) {
    Object.keys(this.eventListeners).map(eventName => {
      const listeners = this.eventListeners[eventName];
      this._remove(listeners, listener);
      if (listeners.length === 0) {
        delete this.eventListeners[eventName];
      }
    });
  }

  private _remove(array: any, item: any) {
    if (!array) return;
    for (let i = 0, l = array.length; i < l; i++) {
      if (item === array[i]) array.splice(i, 1);
    }
  }
}

export default EventBus.getInstance();
