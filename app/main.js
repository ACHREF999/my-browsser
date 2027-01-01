// Welcome to your browser!
//
// Stage 1: uncomment the code below, read it, then run `learncraft test`.
// The stage's instructions explain each part: run `learncraft read`.

//import net from 'node:net'
import { parseArgs } from './cli.js';
import { BROWSER_NAME ,WINDOW_WIDTH,WINDOW_HEIGHT} from './CONFIG.js';
import { removeTags , decodeCharacterEntities} from './html.js';
import {request} from './http.js'
import { load } from './load.js';
import { resolve,URL2Obj, URL_TYPE } from './url.js';
import { layout } from './layout.js';


import {Window} from 'skia-canvas'


//const {request} = require('./http');



const bodySep = '\r\n\r\n'




function handleFetch(response,flags){
    
    if(flags['-i']){
        console.log(response.statusLine)
        for(const [key,value] of response.headers){
            console.log(`${key.toLowerCase()}: ${value.trim()}`)
        }
        console.log('')
    }
    
    console.log(response.body.toString())
}

function handleResolve(resolvedURL){
    console.log(resolvedURL);
}

function handleText(bodyText,flags){
    console.log(bodyText)
}







async function main() {
    const {command,flags,url,secondUrl} = parseArgs(process.argv)

    if(command== 'resolve'){
        const resolvedURL = resolve(url,secondUrl);
        handleResolve(resolvedURL)
        process.exit(0)
    }

    if(command == 'fetch'){
        const response = await load(url)
        handleFetch(response,flags);
        process.exit(0)
    }
    
    if(command == 'text'){
        const response = await load(url)
        let cleanedBody = removeTags(response.body)
        cleanedBody = decodeCharacterEntities(cleanedBody)

        handleText(cleanedBody,flags)
        process.exit(0)
    }

    if(command == 'paint'){
        const response = await load(url)
        let cleanedBody = removeTags(response.body)
        cleanedBody = decodeCharacterEntities(cleanedBody)
        const testFont = {
            measure : (word)=>{
                return {
                    width:word.length * 8,
                    ascent:12,
                    descent:4,
                }
            }
        }
        flags['--width'] = flags['--width'] || WINDOW_WIDTH
        const words = layout(cleanedBody,flags,testFont)


        words.forEach(value=>{
            console.log(`Text ${value.x} ${value.y} "${value.text}"`)
        })

        process.exit(0)

    }
    if(!command && url){
        const response = await load(url)
        let cleanedBody = decodeCharacterEntities(removeTags(response.body))
        const window = new Window(WINDOW_WIDTH,WINDOW_HEIGHT,{title:BROWSER_NAME})
        window.ctx.font = '16px serif'

        const font = {
            measure : (word)=>{
                let wordMeasure = window.ctx.measureText(word)
                return {
                    width:wordMeasure.width,
                    ascent:wordMeasure.fontBoundingBoxAscent,
                    descent:wordMeasure.fontBoundingBoxDescent,
                }
            }
        }
        flags['--width'] = flags['--width'] || WINDOW_WIDTH


        const words = layout(cleanedBody,flags,font)

        words.forEach(value=>{
                window.ctx.fillText(value.text,value.x,value.y);
        })





    }
    const window = new Window(WINDOW_WIDTH,WINDOW_HEIGHT,{title:BROWSER_NAME})

    window.ctx.font = '16px serif'
    window.ctx.fillText('Hello',8,20);






}

await main();


