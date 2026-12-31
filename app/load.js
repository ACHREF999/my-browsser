import { URL2Obj,URL_TYPE,resolve } from "./url.js";
import { request } from "./http.js";
import { readFile } from 'node:fs/promises';
import { BROWSER_NAME } from "./CONFIG.js";

export const MAX_REDIRECT_RETRIES = 10;


function isRedirect(response) {
    let location = null;
    for (let [key,value] of response.headers){
        if(key.toLowerCase().trim() == 'location'){
            location = value.trim().toLowerCase();
            break;
        }
    }
    return (((response.status - (response.status%100) )/ 100) === 3) && (location !== null)
}


function getHeader(response,_key){
    let result = [];
    for (let [key,value] of response.headers){
        if(key.toLowerCase().trim() == _key.toLowerCase().trim()){
            result.push( value.trim().toLowerCase() );
            
        }
    }

    return result


}

export async function load(url){
    const urlOBJ = URL2Obj(url);
    if(urlOBJ.type == URL_TYPE.FILE){
        const content = await readFile(urlOBJ.path);
        
        return {status:200,headers:[],body:content}
    }
    if(urlOBJ.type == URL_TYPE.DATA){
        const {scheme, mediaType,encoding,data} = urlOBJ
        let content ;
        if(encoding){
            content = Buffer.from(data,'base64').toString()

        }else{
            content = decodeURIComponent(data)
        }

        return {status:200,headers:[],body:Buffer.from(content)}
    }

    let redirectRetries = 0;
    let currentUrl = url;
    let response = null;
    while(redirectRetries < MAX_REDIRECT_RETRIES){
        response = await request(currentUrl,null,BROWSER_NAME)
        const redirect = isRedirect(response)
        if( redirect ){
            redirectRetries += 1;
            currentUrl = getHeader(response,'Location')[0]
            currentUrl = resolve(url,currentUrl)
            
        }
        else{
            break;
        }
    }

    if(redirectRetries == MAX_REDIRECT_RETRIES){
        console.error('too many redirects');
        process.exit(1);
    }
    return response
}