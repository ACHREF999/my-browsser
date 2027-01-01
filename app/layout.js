export function layout(bodyText,flags){
    const trimmed = bodyText.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g,'')
    const words =  trimmed.split(/[ \t\r\n]+/)
    let xPadding = 8;
    let x = xPadding;
    let y = 20;
    const results = []
    let maxWidth = flags['--width'] || null


    for (let word of words){
        
        if(maxWidth && x != xPadding && (word.length*8 + x > maxWidth - xPadding)){
            x = xPadding;
            y += 20
        }

        results.push({text:word,x : x,y:y})
        x += word.length*8 + 8
    }


    return results

}