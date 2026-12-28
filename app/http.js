'use strict';
import net from 'node:net';

const STATE = Object.freeze({
    READING_HEAD:Symbol('READING_HEAD'),
    READING_BODY:Symbol('READING_BODY'),
    DONE:Symbol('DONE'),
})

const MODE = Object.freeze({
    CONTENT_LENGTH:Symbol('CONTENT_LENGTH'),
    CHUNKED:Symbol('CHUNKED'),
    TCP_END:Symbol('TCP_END'),
})

const HEAD_BODY_DELIM = '\r\n\r\n';
const HEAD_BODY_DELIM_BUF = Buffer.from(HEAD_BODY_DELIM);
const CRLF = '\r\n'
const CRLF_BUF = Buffer.from(CRLF);

function parseHead(head){

    let statusLine = head.slice(0,head.indexOf('\r\n'))
    let headers = head.slice(head.indexOf('\r\n')+'\r\n'.length)

    headers = headers.split('\r\n')


    let headersArrayDict = []

    for (let header of headers){
        let headerKey = header.slice(0,header.indexOf(':'))
        let headerValue = header.slice(header.indexOf(':')+1)
        headersArrayDict.push([headerKey,headerValue]);

    }

    return {
        'statusLine':statusLine,
        'headers':headersArrayDict
    }

}


function getProvisionedLength(head){

        const headObj = parseHead(head)
        for (const [key,value] of headObj.headers){
            
            if(key.trim().toLowerCase() =='Transfer-Encoding'.toLowerCase() ){
                return [null, true]

            }
            if(key.trim().toLowerCase()=='Content-Length'.toLowerCase()){
                // console.log(key,value)
                return [parseInt(value) , false]
            }

            
        }

        return [null,null]

    }


/*
    WHAT I REALLY NEED, a state machine here , 
    at first im reading the HEAD , when i get the signal i change state,
    before i start reading body i must set the MECHANISM of reading the body through the head
    now i am reading body according to the set mechanism
    when i am done , I return the promise object

    in the main they do what they want with it

    i want something like  : {
        parseHead,
        GetMode
        

    }

*/
function URL2Obj(url){
        const rest = url.slice("http://".length);
        const slash = rest.indexOf("/");
        const hostAndPort = slash === -1 ? rest : rest.slice(0, slash);
        const path = slash === -1 ? "/" : rest.slice(slash);
        const [host, port = "80"] = hostAndPort.split(":");

        return {host,port,path,hostAndPort}
}



class HttpResponseParser{
    constructor(url){
        this.url = url;
        const {host,port,path} = URL2Obj(this.url);
        this.host = host;
        this.port = port;
        this.path = path;
        this.chunks = []
        this.state = STATE.READING_HEAD;
        this.mode = MODE.TCP_END;
        this.contentLength = null;
        this.handled = false;
        this.result = {
            status:null,
            statusLine:null,
            headers:null,
            body:null
        }
    }

    static extractStatus(statusLine){
        let rest = statusLine;
        const HTTPver = statusLine.slice(0,statusLine.indexOf(' '))
        rest = statusLine.slice(statusLine.indexOf(' ')+1)
        const status = rest.slice(0,rest.indexOf(' '))
        rest = rest.slice(rest.indexOf(' ')+1)
        const description = rest
        return {
            HTTPver,
            status,
            description
        }
    }

    static parseHead(head){

        const statusLine = head.slice(0,head.indexOf(CRLF))
        const {HTTPver,status,description} = HttpResponseParser.extractStatus(statusLine);
        // console.log('hello')
        // console.log(
            // {HTTPver,status,description}
        // )
        let headers = head.slice(head.indexOf(CRLF)+CRLF.length)

        headers = headers.split(CRLF)


        let headersArrayDict = []

        for (let header of headers){
            let headerKey = header.slice(0,header.indexOf(':'))
            let headerValue = header.slice(header.indexOf(':')+1)
            headersArrayDict.push([headerKey.trim().toLowerCase(),headerValue.trim().toLowerCase()]);

        }

        return {
            status,
            HTTPver,
            description,
            statusLine,
            headers:headersArrayDict
            }
    }

    static parseBody(body,mode,contentLength){
        const result = {
            body:null,
            finished:false
        }
        switch (mode) {
            case MODE.CONTENT_LENGTH:
                if(contentLength==null){
                    assert(false,'UNREACHABLE');
                }
                
                if(body.length < contentLength){
                    result.body = null;
                    result.finished = false
                }else{
                    result.body = body;
                    result.finished= true;
                }
                


                break;
        
            case MODE.CHUNKED :
                let bodyChunks = []
                // so a while loop , we get the chunk , if the rest of body < current chunk length return false, else we advance and update the current chunk length and we keep going until the chunk length == 0 then we return true
                if(!body.includes(CRLF_BUF)){
                    result.body = null;
                    result.finished = false;

                    break;
                }
                else{
                    let currentChunkLengthBuff = body.subarray(0,body.indexOf(CRLF_BUF))
                    let restOfBody = body.subarray(body.indexOf(CRLF_BUF) + CRLF_BUF.length)
                    let currChunkLength = parseInt(currentChunkLengthBuff.toString(),16);
                    while(currChunkLength !== 0){
                        if(restOfBody.length < currChunkLength + 2){
                            result.body = null
                            result.finished = false
                            break;
                        }
                        bodyChunks.push(restOfBody.subarray(0,currChunkLength));

                        restOfBody = restOfBody.subarray(currChunkLength+2)
                        if(!restOfBody.includes(CRLF_BUF)){
                            result.body = null;
                            result.finished = false;
                            break;
                        }
                        currentChunkLengthBuff = restOfBody.subarray(0,restOfBody.indexOf(CRLF_BUF));
                        currChunkLength = parseInt(currentChunkLengthBuff.toString(),16);
                        restOfBody = restOfBody.subarray(restOfBody.indexOf(CRLF_BUF) + CRLF_BUF.length)

                    }

                    if(currChunkLength==0){
                        result.body = Buffer.concat(bodyChunks);
                        result.finished = true
                    }



                }




                break;
            default:
                break;
        }

        return result;


    }

    static determineMode(headObj){
        let headers = headObj.headers;
        let result = {
            mode:null,
            param:null,
        }

        result.mode =  MODE.TCP_END
        for (const [key,value] of headers){
                
                if(key.trim().toLowerCase() =='Transfer-Encoding'.toLowerCase() ){
                    result.mode = MODE.CHUNKED

                }
                if(key.trim().toLowerCase()=='Content-Length'.toLowerCase()){
                    result.mode = MODE.CONTENT_LENGTH
                    result.param = parseInt(value);
                }

            
        }



        return result
    }


    push(chunk){
        
        this.chunks.push(chunk)
        switch (this.state) {

            case STATE.READING_HEAD:
                // if delim , parse HEAD , get headers , set mode , set new state
                if(Buffer.concat(this.chunks).includes(HEAD_BODY_DELIM_BUF)){
                    let Bytes = Buffer.concat(this.chunks);
                    let head = Bytes.toString().slice(0,Bytes.indexOf(HEAD_BODY_DELIM_BUF));
                    let headObj = HttpResponseParser.parseHead(head); // we get statusLine and headers
                    
                    let modeObj = HttpResponseParser.determineMode(headObj);
                    this.mode = modeObj.mode;
                    this.contentLength = modeObj.param;


                    this.result.statusLine = headObj.statusLine;
                    this.result.status = parseInt(headObj.status);
                    this.result.headers = headObj.headers;

                    
                    let BodyOffset = Bytes.indexOf(HEAD_BODY_DELIM_BUF) + HEAD_BODY_DELIM_BUF.length; 
                    this.chunks = [
                        Bytes.slice(BodyOffset),
                    ]
                    
                    this.state = STATE.READING_BODY;
                    
                }
                //?

            case STATE.READING_BODY:
                if(this.chunks.length && !this.handled){
                    const bodyPart = Buffer.concat(this.chunks)
                    const {body,finished} = HttpResponseParser.parseBody(bodyPart,this.mode,this.contentLength)

                    if(finished){
                        this.result.body = body;
                        this.state = STATE.DONE;
                        this.handled = true;
                    }
                }
                
                break;
            case STATE.DONE:
                
                break;
        
            default:
                assert(false,'UNREACHABLE')
                break;
        }
    }




    isDone(){

        return this.state == STATE.DONE;
    }

    getResult(){

        return this.result;
    }


    terminate(){
        if(this.mode != MODE.TCP_END) {
            return false
        }
        if(this.state == STATE.READING_BODY){
            const body = Buffer.concat(this.chunks)
            this.result.body = body;
            this.state = STATE.DONE;
            this.handled = true;
            
        }
        if(this.state == STATE.DONE){
            return true
        }
        return false
    }
}



export function request(url,method=null,browserName=null){
    return new Promise((resolve,reject)=>{

        let handled = false;
    
        const parser = new HttpResponseParser(url);
    
        const {host,port,path,hostAndPort} = URL2Obj(url)
        const socket = net.createConnection({ host, port: Number(port) }, () => {
            socket.write(`GET ${path} HTTP/1.1\r\n` + `Host: ${hostAndPort}\r\n` + `User-Agent: ${browserName}\r\n` + `\r\n`);
        });
    
    
        socket.on('data', (chunk) =>{
            parser.push(chunk);
            if(parser.isDone() && !handled){
                socket.end();
                handled = true;
                resolve(parser.getResult())
    
            }
    
        });

        socket.on('end',()=>{
            if(!handled){
                parser.terminate()
                handled = true;
                resolve(parser.getResult());
            }
            

        });

        socket.on('error',(err)=>{
            parser.terminate()
            reject({...parser.getResult(),error:err})
        })



    })
    



    





}


// module.exports = {
//     request,
//}