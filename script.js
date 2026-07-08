const countries = {
    "en-GB": "English",
    "es-ES": "Spanish",
    "fr-FR": "French",
    "de-DE": "German",
    "it-IT": "Italian",
    "pt-PT": "Portuguese",
    "hi-IN": "Hindi",
    "zh-CN": "Chinese",
    "ja-JP": "Japanese",
    "ko-KR": "Korean",
    "ru-RU": "Russian",
    "ar-SA": "Arabic",
    "ur-PK": "Urdu",
    "nl-NL": "Dutch",
    "el-GR": "Greek",
    "tr-TR": "Turkish",
    "vi-VN": "Vietnamese",
    "th-TH": "Thai",
    "id-ID": "Indonesian",
    "pl-PL": "Polish",
    "sv-SE": "Swedish"
};

const fromText = document.querySelector(".from-text");
const toText = document.querySelector(".to-text");
const exchangeIcon = document.querySelector(".exchange");
const selectTags = document.querySelectorAll("select");
const translateBtn = document.querySelector(".translate-btn");
const icons = document.querySelectorAll(".icons i");

selectTags.forEach((tag, id) => {
    for (let country_code in countries) {
        let selected = id == 0 ? country_code == "en-GB" ? "selected" : "" : country_code == "es-ES" ? "selected" : "";
        let option = `<option ${selected} value="${country_code}">${countries[country_code]}</option>`;
        tag.insertAdjacentHTML("beforeend", option);
    }
});

exchangeIcon.addEventListener("click", () => {
    let tempText = fromText.value;
    let tempLang = selectTags[0].value;
    fromText.value = toText.value;
    toText.value = tempText;
    selectTags[0].value = selectTags[1].value;
    selectTags[1].value = tempLang;
});

fromText.addEventListener("keyup", () => {
    if (!fromText.value) {
        toText.value = "";
    }
});

translateBtn.addEventListener("click", () => {
    let text = fromText.value.trim();
    let translateFrom = selectTags[0].value;
    let translateTo = selectTags[1].value;
    
    if (!text) return;
    
    toText.setAttribute("placeholder", "Translating...");
    toText.value = "";
    
    // Using free MyMemory translation API
    let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${translateFrom}|${translateTo}`;
    
    fetch(apiUrl)
        .then(res => res.json())
        .then(data => {
            toText.value = data.responseData.translatedText;
            
            // Check for more accurate matches if available
            if (data.matches && data.matches.length > 0) {
                data.matches.forEach(match => {
                    if (match.id === 0) {
                        toText.value = match.translation;
                    }
                });
            }
            toText.setAttribute("placeholder", "Translation will appear here...");
        })
        .catch(error => {
            console.error(error);
            toText.value = "Error during translation. Please try again later.";
            toText.setAttribute("placeholder", "Translation will appear here...");
        });
});

icons.forEach(icon => {
    icon.addEventListener("click", ({target}) => {
        if (!fromText.value && !toText.value) return;
        
        const isFrom = target.id.includes("from");
        const textToUse = isFrom ? fromText.value : toText.value;
        const langToUse = isFrom ? selectTags[0].value : selectTags[1].value;
        
        if (!textToUse) return;
        
        if (target.classList.contains("fa-copy")) {
            navigator.clipboard.writeText(textToUse).then(() => {
                // Visual feedback for copy
                const originalClasses = target.className;
                target.className = "fas fa-check";
                target.style.color = "#22c55e";
                
                setTimeout(() => {
                    target.className = originalClasses;
                    target.style.color = "";
                }, 1500);
            });
        } else {
            // Text to speech
            let utterance = new SpeechSynthesisUtterance(textToUse);
            utterance.lang = langToUse;
            speechSynthesis.speak(utterance);
        }
    });
});
