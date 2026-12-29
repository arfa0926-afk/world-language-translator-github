
const $ = id => document.getElementById(id);

const langs = [
    ["id","Indonesia"],["en","Inggris"],["jv","Jawa"],
    ["su","Sunda"],["es","Spanyol"],["fr","Prancis"],
    ["de","Jerman"],["it","Italia"],["pt","Portugis"],
    ["nl","Belanda"],["ru","Rusia"],["tr","Turki"],
    ["ar","Arab"],["hi","Hindi"],["th","Thailand"],
    ["vi","Vietnam"],["zh-CN","Mandarin"],["ja","Jepang"],
    ["ko","Korea"],["ms","Melayu"],["tl","Filipino"],
    ["sv","Swedia"],["no","Norwegia"],["da","Denmark"],
    ["fi","Finlandia"],["el","Yunani"],["he","Ibrani"],
    ["fa","Persia"],["ta","Tamil"],["ro","Rumania"],
    ["hu","Hungaria"],["cs","Ceko"],["bg","Bulgaria"],
    ["hr","Kroasia"],["sr","Serbia"],["sw","Swahili"],
    ["af","Afrikaans"],["ne","Nepal"],["km","Khmer"],
    ["my","Myanmar"]
];

// Memuat pilihan bahasa
langs.forEach(([code,name]) => {
    $("source").add(new Option(name,code));
    $("target").add(new Option(name,code));
});

$("source").value = "id";
$("target").value = "en";

// Kamus koreksi
const dictionary = {
    "id-en": {
        "kamu orang mana":"Where are you from?",
        "kamu dari mana":"Where are you from?",
        "kamu tinggal di mana":"Where do you live?",
        "apa kabar":"How are you?",
        "lagi apa":"What are you doing?",
        "sedang apa":"What are you doing?",
        "mau kemana":"Where are you going?",
        "siapa nama kamu":"What is your name?",
        "ayo main":"Let's play!",
        "terima kasih":"Thank you.",
        "sama sama":"You're welcome.",
        "aku tidak tahu":"I don't know.",
        "aku lapar":"I'm hungry.",
        "aku mengantuk":"I'm sleepy.",
        "tunggu sebentar":"Wait a moment.",
        "aku bercanda":"I'm just kidding.",
        "tidak apa apa":"It's okay."
    },

    "en-id": {
        "where are you from":"Kamu orang mana?",
        "where do you live":"Kamu tinggal di mana?",
        "how are you":"Apa kabar?",
        "what are you doing":"Kamu sedang apa?",
        "where are you going":"Kamu mau ke mana?",
        "what is your name":"Siapa nama kamu?",
        "let's play":"Ayo main!",
        "thank you":"Terima kasih.",
        "you're welcome":"Sama-sama.",
        "i don't know":"Aku tidak tahu.",
        "i'm hungry":"Aku lapar.",
        "wait a moment":"Tunggu sebentar.",
        "i'm just kidding":"Aku hanya bercanda."
    }
};

function normalize(text) {
    return text.toLowerCase()
        .trim()
        .replace(/[?!.,]+$/g,"")
        .replace(/\s+/g," ");
}

function status(text,error=false) {
    $("status").textContent = text;
    $("status").style.color = error ? "#ff7777" : "";
}

function checkDictionary(text,from,to) {
    const key = `${from}-${to}`;
    return dictionary[key]?.[normalize(text)] || null;
}

// Membagi teks panjang
function splitText(text,maxBytes=430) {
    const chunks = [];
    let current = "";

    for(const word of text.split(/(\s+)/)) {
        if(
            new TextEncoder().encode(current+word).length > maxBytes &&
            current
        ) {
            chunks.push(current);
            current = "";
        }

        current += word;
    }

    if(current) chunks.push(current);
    return chunks;
}

// Menghubungkan ke API penerjemah
async function translateAPI(text,from,to) {
    const params = new URLSearchParams({
        q:text,
        langpair:`${from}|${to}`,
        mt:"1"
    });

    const response = await fetch(
        "https://api.mymemory.translated.net/get?" + params
    );

    if(!response.ok) {
        throw new Error("Server penerjemah bermasalah.");
    }

    const data = await response.json();

    if(data.responseStatus !== 200) {
        throw new Error(
            data.responseDetails || "Bahasa tidak tersedia."
        );
    }

    const result = data.responseData?.translatedText;

    if(!result) {
        throw new Error("Hasil terjemahan kosong.");
    }

    const decoder = document.createElement("textarea");
    decoder.innerHTML = result;

    return decoder.value;
}

// Fungsi terjemahan utama
async function translate() {
    const text = $("input").value.trim();
    const from = $("source").value;
    const to = $("target").value;

    if(!text) {
        return status("Masukkan kalimat terlebih dahulu.",true);
    }

    if(from === to) {
        return status("Pilih dua bahasa berbeda.",true);
    }

    $("go").disabled = true;
    $("go").textContent = "Memproses...";

    try {
        const correction = checkDictionary(text,from,to);

        if(correction) {
            $("output").textContent = correction;
            status("Terjemahan selesai!");
            return;
        }

        const chunks = splitText(text);
        const results = [];

        for(let i=0;i<chunks.length;i++) {
            status(`Menerjemahkan ${i+1}/${chunks.length}...`);

            const result = await translateAPI(
                chunks[i],from,to
            );

            results.push(result);
        }

        $("output").textContent = results.join("");
        status("Terjemahan berhasil!");
    }

    catch(error) {
        $("output").textContent = "";
        status(error.message,true);
    }

    finally {
        $("go").disabled = false;
        $("go").textContent = "Terjemahkan sekarang →";
    }
}

// Tombol terjemahkan
$("go").addEventListener("click",translate);

// Tombol hapus
$("clear").addEventListener("click",() => {
    $("input").value = "";
    $("output").textContent = "";
    status("Teks berhasil dihapus.");
});

// Tombol salin
$("copy").addEventListener("click",async() => {
    const text = $("output").textContent;

    if(!text) {
        return status("Belum ada hasil.",true);
    }

    try {
        await navigator.clipboard.writeText(text);
        status("Berhasil disalin!");
    }
    catch {
        status("Gagal menyalin hasil.",true);
    }
});

// Tombol suara
$("speak").addEventListener("click",() => {
    const text = $("output").textContent;

    if(!text) {
        return status("Belum ada hasil.",true);
    }

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = $("target").value;

    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
});

// Tombol tukar bahasa
$("swap").addEventListener("click",() => {
    const source = $("source").value;
    const target = $("target").value;

    $("source").value = target;
    $("target").value = source;

    const input = $("input").value;
    const output = $("output").textContent;

    if(output) {
        $("input").value = output;
        $("output").textContent = input;
    }
});
