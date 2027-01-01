import {DEFAULT_WINDOW_PADDING , WINDOW_WIDTH} from './CONFIG.js';


export function layout(bodyText,flags,font){
    const trimmed = bodyText.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g,'')
    const words =  trimmed.split(/[ \t\r\n]+/)

    let x = DEFAULT_WINDOW_PADDING;
    let y = DEFAULT_WINDOW_PADDING + font.measure(' ').ascent;
    const results = []
    let maxWidth = flags['--width'] || WINDOW_WIDTH


    for (let word of words){
        const {width,ascent,descent} = font.measure(word)
        
        if(maxWidth && x != DEFAULT_WINDOW_PADDING && (x + width  > maxWidth - DEFAULT_WINDOW_PADDING)){
            x = DEFAULT_WINDOW_PADDING;
            y +=   1.25* ( ascent + descent)
        }

        results.push({text:word,x : x,y:y})
        x += width + font.measure(' ').width
    }


    return results

}