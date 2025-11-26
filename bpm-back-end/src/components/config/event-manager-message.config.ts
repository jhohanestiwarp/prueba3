

interface EventManagerHeaders {
    correlationId: string,
    taskId: string,
}

export class EventManagerMessage {
    action: string;
    sourceMs: string;
    token: string;
    data: any;
    headers: EventManagerHeaders;

    constructor(data: any, headers: any) {
		// sistem who make the event call
        this.sourceMs = process.env.APP;
		// principal attribute for data of event
        this.data = data;
		// object to be returned in response event
        this.headers = headers;
    }

}
