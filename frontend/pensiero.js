
const pensieri = [
    {
        testo: "Non devi avere tutto sotto controllo per poter fare un passo avanti.",
        autore: ""
    },
    {
        testo: "Anche i piccoli progressi meritano di essere riconosciuti.",
        autore: ""
    },
    {
        testo: "Non confondere una giornata difficile con una vita difficile.",
        autore: ""
    },
    {
        testo: "Concederti una pausa non significa rinunciare ai tuoi obiettivi.",
        autore: ""
    },
    {
        testo: "Non è necessario essere perfetti per essere orgogliosi di sé.",
        autore: ""
    },
    {
        testo: "Ogni percorso ha i suoi tempi: non devi seguire quelli degli altri.",
        autore: ""
    },
    {
        testo: "A volte andare avanti significa semplicemente ricominciare.",
        autore: ""
    },
    {
        testo: "Il tuo valore non dipende dai risultati che raggiungi.",
        autore: ""
    },
    {
        testo: "Non tutto ciò che richiede tempo è tempo sprecato.",
        autore: ""
    },
    {
        testo: "Imparare significa anche sbagliare e concedersi il tempo di capire.",
        autore: ""
    },
    {
        testo: "Non devi risolvere tutto oggi.",
        autore: ""
    },
    {
        testo: "La costanza non significa non fermarsi mai, ma riprendere il cammino.",
        autore: ""
    },
    {
        testo: "Prenderti cura di te è parte del tuo percorso, non una distrazione.",
        autore: ""
    },
    {
        testo: "Non misurare i tuoi progressi usando il percorso di qualcun altro.",
        autore: ""
    },
    {
        testo: "Anche un passo piccolo può portarti più lontano di quanto immagini.",
        autore: ""
    },
    {
        testo: "Il presente è l'unico tempo che possiamo davvero vivere.",
        autore: ""
    },
    {
        testo: "Non abbiamo poco tempo, ma ne abbiamo perduto molto.",
        autore: "Seneca – De brevitate vitae"
    },
    {
        testo: "Il mondo è trasformazione; la vita, opinione.",
        autore: "Marco Aurelio – Ricordi, IV, 3"
    },
    {
        testo: "La vita è fatta naturalmente per la vita e non per la morte.",
        autore: "Giacomo Leopardi – Zibaldone"
    },
    {
        testo: "Come nella favola, così anche nella vita importa non quanto lungo tempo sia durata, ma quanto bene.",
        autore: "Seneca – Lettere a Lucilio, 77"
    }
];

function mostraPensiero() {
    const oggi = new Date();

    const data = 
        `${oggi.getFullYear()}-${oggi.getMonth() + 1}-${oggi.getDate()}`;

    const numero = data
        .split("-")
        .reduce((somma, valore) => somma + Number(valore), 0)
        % pensieri.length;

    const pensiero = pensieri[numero];

    const testoElement = document.getElementById("pensiero-testo");
    const autoreElement = document.getElementById("pensiero-autore");

    if (testoElement && autoreElement) {
        testoElement.textContent = `“${pensiero.testo}”`;
        autoreElement.textContent = pensiero.autore;
    }
}

mostraPensiero();
