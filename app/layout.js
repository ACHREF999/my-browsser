export function layout(bodyText,flags){
    const trimmed = bodyText.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g,'')
    const words =  trimmed.split(/[ \t\r\n]+/)
    let offset = 8;
    const results = []
    for (let word of words){
        results.push({text:word,x : offset,y:20})
        offset += word.length*8 + 8
    }


    return results

}