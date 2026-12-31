export const FIXED_CHARACTER_ENTITIES_DICT = {
    '&lt;':'<',
    '&gt;':'>',
    '&amp;':'&',
    '&quot;':'"',
    '&apos;':"'",
    '&nbsp;':"\u00A0",
}


export function removeTags(body){
    const bodyText  = body.toString('utf8')
        let isTag = false;
        let finalText = ''
        for (let char of bodyText){
            if(char =='<'){
                isTag = true;
                continue;
            }
            if(char == '>'){
                isTag = false;
                continue;
            }
            if(isTag){
                continue;
            }
            finalText += char;

        }

        return finalText
}

function resolveCode(code){
    if(FIXED_CHARACTER_ENTITIES_DICT[code]){
        return FIXED_CHARACTER_ENTITIES_DICT[code]
    }
    if(code.startsWith('&#')){
        let base = 10;
        let offset = 2;
        if(code.toLowerCase().startsWith('&#x')){
            base = 16
            offset = 3
        }

        let numberCode = parseInt(code.substring(offset,code.length -1),base)

        return String.fromCodePoint(numberCode)
    }

    return code
}

export function decodeCharacterEntities(cleanedText){

    let isDecoding=false;
    let finalText = '';
    let currentCode = ''


    for(let char of cleanedText){
        
        
        if(char=='&'){
            isDecoding=true;
            currentCode += char;
            continue
        }
        if(isDecoding){
            currentCode += char
            if(char == ';'){
                isDecoding = false;
                let resolvedCode = resolveCode(currentCode)
                finalText += resolvedCode;
                currentCode = ''
            }
            if(char == ' '){
                finalText += currentCode
                currentCode = ''
                isDecoding = false
            }
            continue;
        }

        finalText += char
    }

    
    

    return finalText

}