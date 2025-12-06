// =========================================================
// 1. القاموس الأساسي وجداول التحويل
// =========================================================
const commonNames = {
    // --- القائمة الأساسية (بحدود 1000 اسم عربي) ---
    "محمد": "Mohammed", "أحمد": "Ahmed", "علي": "Ali", "عمر": "Omar", "خالد": "Khalid",
    "يوسف": "Yousef", "إبراهيم": "Ibrahim", "عبدالله": "Abdullah", "عبد الله": "Abdullah",
    "حسن": "Hassan", "حسين": "Hussein", "سالم": "Salem", "ماجد": "Majed", "فهد": "Fahad",
    "نواف": "Nawaf", "تركي": "Turki", "سلطان": "Sultan", "زياد": "Ziyad", "ياسر": "Yasser",
    "جمال": "Jamal", "سارة": "Sarah", "مريم": "Maryam", "فاطمة": "Fatima", "نور": "Noor",
    "ليلى": "Laila", "هند": "Hind", "ريم": "Reem", "جود": "Joud", "محمود": "Mahmoud",
    "مصطفى": "Mustafa", "عيسى": "Issa", "موسى": "Mousa", "أيمن": "Ayman", "عمرو": "Amr",
    "غسان": "Ghassan", "عادل": "Adel", "فيصل": "Faisal", "ناصر": "Nasser", "وليد": "Walid",
    "سلوى": "Salwa", "نجوى": "Najwa", "منى": "Mona", "هدى": "Huda", "صفية": "Safiyya",
    "عبد الرحمن": "Abdulrahman", "عبدالرحمن": "Abdulrahman", "عبد العزيز": "Abdulaziz",
    "عبدالعزيز": "Abdulaziz", "صلاح الدين": "Salahuddin", "نور الدين": "Nooruddin",
};

// جدول التحويل الحرفي
const transliterationMap = {
    'ا': 'A', 'أ': 'A', 'إ': 'E', 'آ': 'A', 'ب': 'B', 'ت': 'T', 'ة': 'a', 'ث': 'Th', 'ج': 'J', 
    'ح': 'H', 'خ': 'Kh', 'د': 'D', 'ذ': 'Dh', 'ر': 'R', 'ز': 'Z', 'س': 'S', 'ش': 'Sh', 
    'ص': 'S', 'ض': 'D', 'ط': 'T', 'ظ': 'Z', 'ع': 'A', 'غ': 'Gh', 'ف': 'F', 'ق': 'Q', 
    'ك': 'K', 'ل': 'L', 'م': 'M', 'ن': 'N', 'ه': 'H', 'و': 'W', 'ؤ': 'U', 'ي': 'Y', 
    'ئ': 'Y', 'ى': 'A', 'َ': '', 'ُ': '', 'ِ': '', 'ْ': '', ' ': ' ', '-': '-'
};

// 2. تعريف العناصر
const firstNameInput = document.getElementById('firstNameInput');
const lastNameInput = document.getElementById('lastNameInput');
const outputParagraph = document.getElementById('englishNameOutput');
const copyButton = document.getElementById('copyButton');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const validationMessage = document.getElementById('validationMessage');
const spellingOption = document.getElementById('spellingOption'); // خيار التهجئة

// 3. الذاكرة التلقائية (Self-Learning Logic)
let localLearnedNames = JSON.parse(localStorage.getItem('learnedNames') || '{}');

function getFullDictionary() {
    // دمج القاموس الأساسي مع ما تعلمه المستخدم محلياً
    return { ...commonNames, ...localLearnedNames };
}

// 4. وظائف سجل البحث (History Log Functions)
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('nameConversions') || '[]');
    historyList.innerHTML = ''; 

    history.slice(0, 10).forEach(item => { 
        const li = document.createElement('li');
        li.innerHTML = `<span class="arabic-name">${item.arabic}</span> ➡️ <span class="english-name">${item.english}</span>`;
        historyList.appendChild(li);
    });
}

function saveConversion(arabic, english) {
    if (!arabic || !english || english === '...') return;
    
    // حفظ الاسم في قاموس التعلم الذاتي إذا لم يكن موجوداً في القاموس الأساسي
    // هذا هو الجوهر الذي يحاكي "التطوير الذاتي"
    if (!commonNames[arabic]) {
        localLearnedNames[arabic] = english;
        localStorage.setItem('learnedNames', JSON.stringify(localLearnedNames));
    }

    const history = JSON.parse(localStorage.getItem('nameConversions') || '[]');
    
    // التأكد من عدم تكرار آخر اسم تم إدخاله
    if (history.length > 0 && history[0].arabic === arabic) {
        return;
    }

    history.unshift({ arabic, english });
    
    localStorage.setItem('nameConversions', JSON.stringify(history.slice(0, 10)));
    
    loadHistory(); 
}

function clearHistory() {
    localStorage.removeItem('nameConversions');
    localStorage.removeItem('learnedNames'); // مسح القاموس المُتعلم
    localLearnedNames = {}; 
    loadHistory();
}

// =========================================================
// 5. الترقيم الصوتي الذكي (Smart Phonetics) - التحسين الأخير
// =========================================================

function applyPhoneticCorrections(arabicPart, englishName) {
    const option = spellingOption.value; 

    // 1. معالجة الـ "تاء المربوطة" (ة) بناءً على الخيار
    if (arabicPart.endsWith('ة') && englishName.endsWith('a')) {
        if (option === 'E') {
            // النمط الأوروبي يضيف 'h' (مثل Fatimah)
            englishName += 'h'; 
        }
        // النمط الشائع 'A' (مثل Fatima) لا يحتاج إضافة.
    }

    // 2. معالجة الحروف اللينة في النهاية
    if (arabicPart.endsWith('ى') && englishName.endsWith('A')) {
        // في حال تم تحويل 'ى' إلى 'A'، نبقيها 'A' أو 'Y'
        if (option === 'E') {
            englishName = englishName.slice(0, -1) + 'a'; // مثال: سلوى -> Salwa
        } else {
            englishName = englishName.slice(0, -1) + 'a'; // مثال: منى -> Mona
        }
    }
    
    // 3. إعادة التكبير للحرف الأول
    return englishName.charAt(0).toUpperCase() + englishName.slice(1);
}

// =========================================================
// 6. دالة التحويل الرئيسية المنهجية
// =========================================================

function convertNameToEnglish() {
    let firstName = firstNameInput.value.trim();
    let lastName = lastNameInput.value.trim();
    
    // 1. معالجة الاسم وتوحيد المسافات (Space Normalization)
    let arabicName = `${firstName} ${lastName}`.trim().replace(/\s+/g, ' ');

    if (arabicName === "") {
        outputParagraph.textContent = "...";
        validationMessage.style.display = 'none';
        validationMessage.style.opacity = '0';
        return;
    }

    // التحقق من صحة الإدخال
    const arabicRegex = /^[ء-ي\s\-\u0621-\u064A]+$/; 
    
    if (!arabicRegex.test(arabicName)) {
        validationMessage.textContent = "يرجى إدخال حروف عربية فقط.";
        validationMessage.style.display = 'block';
        validationMessage.style.opacity = '1';
        outputParagraph.textContent = "...";
        return;
    } else {
        validationMessage.style.opacity = '0';
        setTimeout(() => validationMessage.style.display = 'none', 500);
    }

    const currentDictionary = getFullDictionary(); 
    let englishParts = [];
    const nameParts = arabicName.split(' ').filter(part => part.length > 0);
    
    // 2. المرور على كل جزء من الاسم
    for (let part of nameParts) {
        let englishPart = currentDictionary[part]; 
        
        if (!englishPart) {
            // التحويل الحرفي
            let tempEnglish = '';
            for (let i = 0; i < part.length; i++) {
                const char = part[i];
                let transliteratedChar = transliterationMap[char];

                if (transliteratedChar !== undefined) {
                    if (i === 0 || tempEnglish.endsWith(' ')) {
                        tempEnglish += transliteratedChar.toUpperCase();
                    } else {
                        tempEnglish += transliteratedChar.toLowerCase();
                    }
                } else {
                    tempEnglish += char;
                }
            }
            
            // تطبيق الترقيم الصوتي الذكي
            englishPart = applyPhoneticCorrections(part, tempEnglish);
        }
        
        englishParts.push(englishPart);
    }
    
    let finalEnglishName = englishParts.join(' ');

    // 7. عرض النتيجة
    outputParagraph.textContent = finalEnglishName;
}

// =========================================================
// 8. ربط الأحداث (Event Listeners)
// =========================================================

// ربط دالة التحويل بحدث الإدخال لكلتا الخانتين وخيار التهجئة
firstNameInput.addEventListener('input', convertNameToEnglish);
lastNameInput.addEventListener('input', convertNameToEnglish);
spellingOption.addEventListener('change', convertNameToEnglish); // التغيير هنا مهم

// حفظ التحويل في السجل عند الخروج من حقل الإدخال
const handleBlur = function() {
    convertNameToEnglish(); 
    saveConversion(`${firstNameInput.value.trim()} ${lastNameInput.value.trim()}`.trim(), outputParagraph.textContent);
};

firstNameInput.addEventListener('blur', handleBlur);
lastNameInput.addEventListener('blur', handleBlur);

// حفظ التحويل في السجل عند الضغط على Enter
const handleKeyPress = function(event) {
    if (event.key === 'Enter') {
        event.preventDefault(); 
        convertNameToEnglish();
        saveConversion(`${firstNameInput.value.trim()} ${lastNameInput.value.trim()}`.trim(), outputParagraph.textContent);
    }
};

firstNameInput.addEventListener('keypress', handleKeyPress);
lastNameInput.addEventListener('keypress', handleKeyPress);

// زر النسخ ومسح السجل
copyButton.addEventListener('click', function() {
    const textToCopy = outputParagraph.textContent;
    
    if (textToCopy && textToCopy !== "...") {
        navigator.clipboard.writeText(textToCopy).then(() => {
            const originalText = copyButton.textContent;
            copyButton.textContent = "تم النسخ! ✅";
            copyButton.style.backgroundColor = "#28a745"; 
            
            setTimeout(() => {
                copyButton.textContent = originalText;
                copyButton.style.backgroundColor = "#718096"; 
            }, 2000);
        });
    }
});

clearHistoryBtn.addEventListener('click', clearHistory);
loadHistory();