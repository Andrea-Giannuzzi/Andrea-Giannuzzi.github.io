// Bilingual content for the portfolio. Edit this file to update text, projects, skills, and tags.
window.PORTFOLIO_DOCUMENTS = Object.freeze({
  kerrNewmanTheory: Object.freeze({
    title: Object.freeze({
      it: "Metrica di Kerr–Newman: fondamenti teorici del simulatore",
      en: "Kerr–Newman Metric: Theoretical Foundations of the Simulator"
    }),
    officialTitle: "Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric",
    designNote: Object.freeze({
      it: "Il design del documento è stato realizzato con l'aiuto dell'IA.",
      en: "The design of the document was created with the help of AI."
    }),
    pages: 86,
    language: "en",
    path: "assets/kerr-newman-metric-theoretical-background.pdf",
    available: true
  })
});

// Shared factual academic data. Keep localized presentation copy in
// PORTFOLIO_CONTENT and update academic facts/coursework here only.
window.ACADEMIC_PROFILE = Object.freeze({
  institution: Object.freeze({
    it: "Università degli Studi di Napoli Federico II",
    en: "University of Naples Federico II"
  }),
  degree: Object.freeze({
    it: "Laurea triennale in Fisica",
    en: "BSc Physics"
  }),
  currentYear: 2,
  weightedAverage: "30.0/30",
  gradedExamsCompleted: 13,
  gradedExamsAtFullMarks: 13,
  honours: 9,
  earnedCredits: 120,
  creditUnit: "CFU",
  expectedGraduation: Object.freeze({
    it: "settembre 2027",
    en: "September 2027"
  }),
  coursework: Object.freeze({
    completed: Object.freeze([
      { it: "Analisi Matematica I", en: "Mathematical Analysis I", honours: true },
      { it: "Geometria", en: "Geometry", honours: true },
      { it: "Chimica", en: "Chemistry", honours: true },
      { it: "Informatica", en: "Informatics", honours: true },
      { it: "Laboratorio di Fisica I", en: "Physics Laboratory I", honours: true },
      { it: "Meccanica e Termodinamica", en: "Mechanics and Thermodynamics", honours: false },
      { it: "Analisi Matematica II", en: "Mathematical Analysis II", honours: false },
      { it: "Meccanica Analitica", en: "Analytical Mechanics", honours: true },
      { it: "Metodi Matematici per la Fisica", en: "Mathematical Methods for Physics", honours: true },
      { it: "Elettromagnetismo", en: "Electromagnetism", honours: true },
      { it: "Laboratorio di Fisica II", en: "Physics Laboratory II", honours: false },
      { it: "Relatività Generale e Cosmologia", en: "General Relativity and Cosmology", honours: true },
      { it: "Onde e Ottica con Laboratorio", en: "Waves and Optics with Laboratory", honours: false }
    ]),
    current: Object.freeze([]),
    planned: Object.freeze([
      { it: "Istituzioni di Meccanica Quantistica", en: "Institutions of Quantum Mechanics" },
      { it: "Elementi di Fisica della Materia", en: "Physics of Matter" },
      { it: "Relatività, Nuclei e Particelle", en: "Relativity, Nuclei and Particles" },
      { it: "Metodi Computazionali in Fisica", en: "Computational Methods in Physics" },
      { it: "Laboratorio di Fisica III", en: "Physics Laboratory III" },
      { it: "Complementi di Fisica Matematica", en: "Advanced Mathematical Physics" },
      { it: "Elementi di Meccanica Statistica", en: "Elements of Statistical Mechanics" }
    ])
  })
});

window.PORTFOLIO_CONTENT = {
  it: {
    meta: {
      homeTitle: "Andrea Giannuzzi | Fisica teorica",
      homeDescription: "Ricerca e progetti di Andrea Giannuzzi in fisica teorica, relatività generale e calcolo scientifico, con appunti e un simulatore di buchi neri.",
      projectsTitle: "Projects | Andrea Giannuzzi",
      projectsDescription: "Progetti GitHub di fisica, calcolo scientifico e analisi dati.",
      notesTitle: "Notes | Andrea Giannuzzi",
      notesDescription: "Appunti scientifici di fisica, matematica e metodi computazionali.",
      researchTitle: "Research | Andrea Giannuzzi",
      researchDescription: "Lavori di ricerca di Andrea Giannuzzi in fisica teorica.",
      blackHoleSimulatorTitle: "Kerr–Newman Black Hole Simulator | Andrea Giannuzzi",
      blackHoleSimulatorDescription: "Simulatore relativistico interattivo di geodetiche equatoriali nella geometria di Kerr–Newman.",
      blogTitle: "Notes | Andrea Giannuzzi",
      blogDescription: "Redirect alla nuova sezione Notes di Andrea Giannuzzi.",
      cvTitle: "CV | Andrea Giannuzzi",
      cvDescription: "CV accademico sintetico di Andrea Giannuzzi.",
      contactTitle: "Contact | Andrea Giannuzzi",
      contactDescription: "Contatti email e GitHub di Andrea Giannuzzi.",
      fourierTitle: "Serie di Fourier | Andrea Giannuzzi",
      fourierDescription: "Articolo di esempio sulle serie di Fourier con formule e codice."
    },
    common: {
      brand: "Andrea Giannuzzi",
      skip: "Salta al contenuto",
      menuLabel: "Apri o chiudi menu",
      github: "GitHub",
      footer: "Costruito con HTML, CSS e JavaScript puri, anche con l'aiuto dell'IA. Pubblicato con GitHub Pages.",
      profilePlaceholder: "Foto profilo",
      focusLabel: "Focus",
      locationLabel: "Situato a"
    },
    academic: {
      institutionLabel: "Università",
      degreeLabel: "Corso di laurea",
      averageLabel: "Media ponderata corrente",
      fullMarksLabel: "Esami con voto a 30/30",
      honoursLabel: "Con lode",
      creditsLabel: "Crediti conseguiti",
      graduationLabel: "Laurea prevista"
    },
    sharedDocuments: {
      openPdf: "Apri PDF",
      downloadPdf: "Scarica PDF",
      pending: "PDF — In preparazione"
    },
    nav: { home: "Home", projects: "Projects", blackHoleSimulator: "Black Hole Simulator", research: "Research", notes: "Notes", cv: "CV", contact: "Contact" },
    home: {
      eyebrow: "Portfolio accademico",
      name: "Andrea Giannuzzi",
      subtitle: "Studente di Fisica (BSc) — Università degli Studi di Napoli Federico II",
      interests: "Fisica Teorica · Relatività Generale · Teoria Quantistica dei Campi · Fisica Matematica · Cosmologia",
      bio: "Studente di Fisica con una forte attenzione teorica e matematica, che combina lo studio analitico con la modellizzazione computazionale. Gli interessi attuali includono la fisica dei buchi neri, la teoria quantistica dei campi in spaziotempo curvo, la cosmologia e i metodi matematici per la fisica.",
      researchAction: "Research",
      simulatorAction: "Simulatore Kerr–Newman",
      cvAction: "CV accademico",
      githubSecondary: "Profilo GitHub",
      focus: "Fisica teorica e matematica",
      snapshotTitle: "Profilo accademico",
      featuredResearchTitle: "Research in evidenza",
      featuredProjectTitle: "Progetto in evidenza",
      selectedWorkTitle: "Lavori selezionati",
      selectedWorkIntro: "Una selezione dell'attuale attività di ricerca e dei progetti di fisica computazionale.",
      researchProblemLabel: "Problema scientifico",
      contributionLabel: "Contributo attuale",
      viewResearch: "Vai a Research",
      launchDemo: "Avvia il simulatore",
      pipeline: "metrica → metrica inversa → derivate analitiche → simboli di Christoffel → integrazione geodetica"
    },
    academicOverview: {
      universityLabel: "Università",
      degreeLabel: "Corso di laurea",
      yearLabel: "Anno corrente",
      yearNames: ["", "Primo anno", "Secondo anno", "Terzo anno"],
      graduationLabel: "Laurea prevista"
    },
    projects: {
      eyebrow: "Projects",
      title: "Progetti",
      intro: "Una selezione di progetti di fisica teorica, calcolo scientifico, analisi dei dati e sviluppo software con strumenti AI.",
      featuredTitle: "Progetti in evidenza",
      featuredIntro: "I lavori più articolati e rappresentativi tra ricerca scientifica e sviluppo software.",
      earlierTitle: "Progetti precedenti e di apprendimento",
      earlierIntro: "Progetti introduttivi che documentano lo sviluppo di metodi analitici e computazionali.",
      openProject: "Apri progetto",
      typeLabel: "Tipologia",
      statusLabel: "Stato",
      technologiesLabel: "Tecnologie",
      overviewTitle: "Panoramica",
      methodTitle: "Modello e metodo",
      resultsTitle: "Funzionalità e risultati",
      requirementsTitle: "Requisiti",
      repositoryTitle: "Repository GitHub",
      repositoryText: "Il codice sorgente e la documentazione completa sono disponibili nella repository del progetto.",
      repositoryLink: "Apri repository",
      repositoryCardLink: "Repository GitHub",
      repositoryUnavailable: "Repository non ancora disponibile",
      liveTitle: "Web app",
      liveText: "Accedi alla web app pubblica di MIRA.",
      liveLink: "Apri MIRA",
      backToProjects: "Torna a Projects",
      unavailableProject: "Progetto non disponibile."
    },
    notes: {
      eyebrow: "Notes",
      title: "Notes",
      intro: "Una libreria ordinata di appunti scientifici divisi per materia, con pagine dedicate e download dei PDF disponibili.",
      subjectsTitle: "Materie",
      notesTitle: "Appunti disponibili",
      noteCountLabel: "note",
      noteCountSingular: "nota",
      subjectOpen: "Apri materia",
      subjectBack: "Torna alle materie",
      emptySubject: "Nessun appunto ancora presente per questa materia.",
      openNote: "Apri nota",
      categoryLabel: "Categoria",
      dateLabel: "Data",
      statusLabel: "Stato",
      readmeTitle: "README",
      abstractTitle: "Obiettivo della nota",
      downloadTitle: "Download PDF",
      downloadPdf: "Download PDF",
      pdfComingSoon: "PDF coming soon",
      backToNotes: "Torna a Notes",
      topicsLabel: "Argomenti trattati",
      prerequisitesLabel: "Prerequisiti",
      referencesLabel: "Riferimenti",
      documentStatusLabel: "Stato del documento"
    },
    research: {
      eyebrow: "Research",
      title: "Research",
      intro: "Lavori di ricerca in corso, progetti teorici e note analitiche, presentati senza confonderli con pubblicazioni.",
      dateLabel: "Data",
      statusLabel: "Stato",
      contextTitle: "Contesto / problema di ricerca",
      contributionTitle: "Contributo attuale",
      methodsTitle: "Metodi",
      resultsTitle: "Risultati / verifiche",
      referenceTitle: "Lavoro di riferimento",
      noteTitle: "Nota di ricerca",
      abstractTitle: "Abstract della nota",
      readNote: "Leggi la nota di ricerca",
      downloadPdf: "Scarica PDF"
    },
    blackHoleSimulator: {
      eyebrow: "Black Hole Simulator",
      title: "Kerr–Newman Black Hole Simulator",
      subtitle: "Simulatore relativistico interattivo per geometrie di buchi neri, geodetiche, traiettorie fotoniche e fenomeni di campo forte.",
      launchDemo: "Vai al simulatore 2D",
      threeD: {
        "open": "Apri simulatore 3D",
        "title": "Black Hole 3D Simulator",
        "subtitle": "Geodetiche 3D · Kerr–Newman",
        "back": "Torna al 2D",
        "parameters": "Parametri",
        "start": "Avvia simulazione",
        "pause": "Pausa",
        "resume": "Riprendi",
        "restart": "Ricomincia",
        "resetCamera": "Ripristina camera",
        "diskToggle": "Disco di accrescimento",
        "ergosphereToggle": "Ergosfera",
        "photonSphereToggle": "Sfera fotonica",
        "iscoToggle": "ISCO",
        "focusMode": "Modalità schermo pulito",
        "exitFocusMode": "Mostra interfaccia",
        "cameraHelp": "Trascina per ruotare · Scorri per zoom · Tasto destro per spostare. Tastiera sulla scena: frecce per ruotare, Maiusc + frecce per spostare, +/− per zoom.",
        "illustration": "Vista in coordinate illustrative, in unità di M: non distanze proprie. Il disco (disattivabile) è ancorato all'ISCO reale con rotazione kepleriana, redshift e beaming Doppler derivati dalla metrica; l'ergosfera mostrata è la superficie reale dove g_tt = 0, non una sfera; le stelle sono all'infinito, direzioni fisse nel cielo senza parallasse, e ognuna mostra l'immagine primaria e quella secondaria, dall'altro lato del buco nero, ricavate da una tabella di lensing precalcolata dal solver — tutti restano approssimazioni (nessun ray tracing per-pixel; le immagini di ordine più alto, a ridosso dell'ombra, non sono disegnate). Traiettorie 3D animate secondo il parametro affine λ, non il tempo osservato.",
        "ready": "Scegli i parametri e premi Avvia simulazione.",
        "imported": "Importata l’ultima simulazione 2D eseguita.",
        "importedFields": "Importati i parametri attuali del 2D. Premi Avvia simulazione.",
        "changed": "Parametri modificati: premi Avvia simulazione per applicarli. La traiettoria visibile conserva i parametri precedenti.",
        "storageError": "Trasferimento della simulazione non disponibile: dati di sessione illeggibili o salvataggio bloccato.",
        "openManual": "Apri il 3D con configurazione manuale",
        "webglError": "Rendering 3D non disponibile. Puoi continuare nel simulatore 2D.",
        "invalidConfiguration": "Inserisci parametri numerici finiti e condizioni iniziali valide.",
        "computing": "Calcolo della traiettoria…",
        "running": "Traiettoria pronta.",
        "scene": "Scena 3D interattiva del buco nero",
        "blackHole": "Buco nero",
        "diagnostics": "Controlli numerici",
        "noRun": "Nessuna traiettoria calcolata.",
        "motionReduced": "Movimento ridotto: animazione in pausa. Premi Riprendi per avviarla.",
        "end": "Animazione terminata.",
        "playback": "Riproduzione: 4 unità di λ al secondo. Il disco e il gas che cade sotto l'ISCO seguono invece il tempo t di un osservatore lontano, 60 M al secondo.",
        "launchConditions": "Posizione e lancio",
        "latitude": "Latitudine iniziale (°)",
        "azimuth": "Azimut del lancio (°)",
        "elevation": "Elevazione locale del lancio (°)",
        "localSpeed": "Velocità locale v/c",
        "localHelp": "Velocità e direzione sono misurate da un osservatore locale ZAMO, trascinato dalla rotazione dello spaziotempo. La posizione azimutale iniziale è fissata a zero per simmetria.",
        "angleHelp": "Latitudine 0°: equatore. Azimut 0°: uscente; 90°: azimutale positivo; 180°: entrante. Elevazione positiva: verso nord rispetto al piano locale radiale-azimutale. L’asse polare è escluso per il limite delle coordinate.",
        "speedHelp": "Particelle massive: 0 ≤ v/c < 1. Fotoni: v/c = 1. Nei lanci personalizzati l’energia locale è normalizzata a 1; preset e importazioni conservano la normalizzazione originale. Non è una frequenza fisica.",
        "derivedHelp": "Quantità iniziali calcolate dai parametri correnti; «Buco nero» e «Controlli numerici», più in basso, descrivono invece l’ultima simulazione eseguita.",
        "iscoRadius": "ISCO del disco (prograda)",
        "radiativeEfficiency": "Efficienza radiativa del disco",
        "radiativeEfficiencyHelp": "Quanta parte della propria energia di riposo (mc²) il gas del disco irraggia prima di cadere nel buco nero: 1 − E_ISCO.",
        "carter": "Costante di Carter 𝒬 / M² (distinta dalla carica elettrica)",
        "carterChange": "Variazione di Carter |Δ𝒬| / max(1, |𝒬₀|)",
        "carterEquatorial": "non significativa: nel moto equatoriale 𝒬 è sempre zero"
      },
      onThisPage: "In questa pagina",
      sectionPhysics: "Fisica",
      physicsTitle: "Fisica del modello",
      physicsIntro: "Il modello utilizza la geometria di Kerr–Newman, che descrive la soluzione stazionaria e assialsimmetrica di Einstein–Maxwell con massa \\(M\\), carica elettrica \\(Q\\) e momento angolare \\(J\\). In unità geometrizzate il parametro di spin è \\(a=J/M\\).",
      limitingCasesTitle: "Famiglie limite",
      equatorialMotionTitle: "Moto equatoriale e stato numerico",
      stateDefinitionText: "Il simulatore descrive ogni geodetica mediante il vettore di stato numerico \\(Y(\\lambda)\\), che raccoglie posizione e vettore tangente allo stesso valore del parametro di evoluzione.",
      stateCoordinatesText: "Le prime quattro componenti \\((t,r,\\theta,\\phi)\\) specificano la posizione nelle coordinate spazio-temporali di Boyer–Lindquist.",
      stateTangentText: "Le ultime quattro \\((v^t,v^r,v^\\theta,v^\\phi)\\) sono le componenti del vettore tangente. Per particelle massive si può scegliere \\(\\lambda=\\tau\\), ottenendo la quadrivelocità \\(v^\\mu=u^\\mu\\); per i fotoni \\(\\lambda\\) è un parametro affine e \\(v^\\mu\\) è un vettore tangente nullo.",
      geodesicsText: "La componente \\(v^\\theta\\) misura il moto polare. Le condizioni iniziali indicano che la traiettoria parte nel piano equatoriale senza moto polare iniziale.",
      fullStateText: "Il simulatore continua a integrare \\(\\theta\\), senza bloccarlo artificialmente: la conservazione numerica di \\(\\theta\\simeq\\pi/2\\) è usata come controllo di consistenza.",
      methodTitle: "Metodo numerico",
      methodIntro: "Il simulatore web ricava le geodetiche direttamente dalla metrica completa, nei sei passaggi dello schema.",
      methodPipelineLabel: "Pipeline del metodo numerico",
      pipelineGeodesic: "Sistema geodetico",
      methodGeometryTitle: "Metrica, inversa e derivate analitiche",
      methodGeometryText: "La metrica completa di Kerr–Newman in coordinate di Boyer–Lindquist viene valutata dopo la conversione degli input in variabili geometrizzate adimensionali. Le derivate necessarie di \\(g_{\\mu\\nu}\\) sono implementate analiticamente, non mediante differenze finite.",
      inverseMetricMeaning: "La quantità \\(g^{\\mu\\nu}\\) non è una metrica fisica diversa: è la matrice inversa di \\(g_{\\mu\\nu}\\) e serve ad alzare gli indici tensoriali.",
      christoffelRoleTitle: "Simboli di Christoffel",
      christoffelRoleText: "La metrica inversa alza il primo indice e consente di costruire, dalle derivate della metrica, i coefficienti di connessione richiesti dall'equazione geodetica.",
      covariantConstantsText: "Le quantità conservate sono naturalmente covarianti: \\(p_t=-E\\), \\(p_\\phi=L_z\\) e \\(p_\\mu=g_{\\mu\\nu}v^\\nu\\). L'inversa permette quindi di ricavare \\(v^\\mu=g^{\\mu\\nu}p_\\nu\\).",
      methodEvolutionTitle: "Sistema geodetico e RK4",
      methodEvolutionText: "Con \\(v^\\mu\\) tra le incognite, l'equazione geodetica del secondo ordine diventa un sistema del primo ordine per le otto componenti di \\(Y\\). Il simulatore web lo integra con il metodo classico di Runge–Kutta del quarto ordine a passo fisso, non con un integratore di produzione ad alta precisione.",
      methodConvergenceTitle: "Passo RK4, ordine di convergenza e stima dell'errore",
      methodConvergenceText: "Ogni passo valuta quattro volte il secondo membro \\(F(Y)\\) del sistema geodetico. L'errore commesso in un singolo passo è \\(O(h^5)\\) e quello accumulato sull'intervallo è \\(O(h^4)\\): dimezzando \\(h\\) l'errore si riduce di circa 16 volte. Il simulatore lo verifica sulla traiettoria calcolata ripetendola con passi \\(2h\\) e \\(4h\\): confronta le posizioni agli stessi valori di \\(\\lambda\\) e ne ricava l'ordine osservato \\(p\\) e la stima di Richardson dell'errore rimasto al passo \\(h\\).",
      methodConvergenceLimits: "Due casi vanno letti a parte. Sulle orbite circolari esatte il secondo membro resta costante lungo l'orbita e RK4 lo integra senza errore di troncamento: le differenze tra i passi sono solo arrotondamento, e la pagina ne mostra il limite superiore. Le orbite fotoniche circolari però sono instabili: lo scarto di arrotondamento dallo stato circolare cresce in modo esponenziale lungo l'orbita, e lì la stima può risultare non affidabile. Gli arresti a un margine dall'orizzonte cadono a valori di \\(\\lambda\\) diversi per passi diversi, quindi il confronto si ferma prima dell'arresto più precoce.",
      methodInitialTitle: "Condizioni iniziali da \\(E\\) e \\(L_z\\)",
      methodInitialText: "Dopo aver ottenuto \\(v^t\\) e \\(v^\\phi\\), la componente radiale segue dalla normalizzazione; Entrante/Uscente seleziona il segno di \\(v^r\\).",
      openCalculationDetails: "Consulta i dettagli di calcolo del simulatore web",
      validationTitle: "Validazione scientifica",
      validationIntro: "Questi controlli usano le stesse funzioni che calcolano la traiettoria e i valori mostrati nella pagina: confrontano i risultati con valori noti o verificano che le quantità conservate restino costanti. Si eseguono una volta all'apertura della pagina e non dipendono dai parametri scelti.",
      validationRunning: "Validazione in corso…",
      validation: {
        overall: "controlli entro la tolleranza dichiarata.",
        unavailable: "La validazione non ha potuto essere completata.",
        analyticalTitle: "Formule: orizzonti, orbite fotoniche e ISCO",
        geodesicTitle: "Geodetiche integrate con RK4",
        geodesicNotes: {
          radialInfall: "Caduta da fermo all'infinito (E = 1, L_z = 0): r(τ) e t(τ) sono noti in forma chiusa, quindi il test misura l'errore di troncamento di RK4. L'ordine osservato confronta i passi 2h e h; il grafico aggiunge 4h e 8h.",
          kerrNewmanInclined: "Orbita di una particella massiva fuori dal piano equatoriale, da r = 12M e latitudine 23°. La soluzione esatta richiede integrali ellittici e qui non è usata: il test controlla che E, L_z, la costante di Carter 𝒬 e la normalizzazione restino costanti."
        },
        shadowTitle: "Ombra vista da un osservatore lontano",
        shadowNote: "Bordi del contorno α(β) disegnato nel pannello dell'ombra, per un osservatore sul piano equatoriale (θₒ = π/2, dove α = −ξ), confrontati con formule chiuse: il raggio dell'ombra di Schwarzschild, 3√3 M; per Reissner–Nordström con q² = 5/8 l'orbita fotonica cade a 2,5 M e il raggio vale rₚ/√f(rₚ); per Kerr i due bordi vengono dalle orbite fotoniche circolari equatoriali di Bardeen.",
        checkColumn: "Controllo / quantità",
        referenceColumn: "Valore di riferimento",
        computedColumn: "Valore calcolato",
        errorColumn: "Errore",
        toleranceColumn: "Tolleranza",
        pass: "Superato",
        fail: "Fallito",
        completedInterval: "intervallo completato",
        incompleteInterval: "intervallo non completato",
        benchmarks: {
          kerrNewmanOuterHorizon: "Orizzonte esterno di Kerr–Newman, a = 0,6, q = 0,48",
          kerrNewmanInnerHorizon: "Orizzonte interno di Kerr–Newman, a = 0,6, q = 0,48",
          reissnerNordstromPhotonSphereRadius25: "Raggio della sfera fotonica di Reissner–Nordström, q² = 5/8",
          kerrPhotonSpherePrograde: "Sfera fotonica prograda di Kerr, a* = 0,7: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrPhotonSphereRetrograde: "Sfera fotonica retrograda di Kerr, a* = 0,7: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanPhotonSpherePrograde: "Orbita fotonica prograda di Kerr–Newman, a = 0,6, q = 0,48: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanPhotonSphereRetrograde: "Orbita fotonica retrograda di Kerr–Newman, a = 0,6, q = 0,48: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanStaticLimit: "Ergosfera: g_tt = 0 sul limite statico, Kerr–Newman a = 0,6, q = 0,48, θ = 60°",
          kerrIscoEnergyPrograde: "ISCO prograda di Kerr, a* = 0,7: E = √(1 − 2M/3r)",
          kerrIscoEnergyRetrograde: "ISCO retrograda di Kerr, a* = 0,7: E = √(1 − 2M/3r)",
          reissnerNordstromIsco: "ISCO di Reissner–Nordström, q = 0,6: dE/dr delle orbite circolari",
          kerrNewmanIscoPrograde: "ISCO prograda di Kerr–Newman, a = 0,6, q = 0,48: dE/dr delle orbite circolari",
          kerrNewmanIscoRetrograde: "ISCO retrograda di Kerr–Newman, a = 0,6, q = 0,48: dE/dr delle orbite circolari",
          schwarzschildShadowRadius: "Raggio dell'ombra di Schwarzschild",
          reissnerNordstromShadowRadius: "Raggio dell'ombra di Reissner–Nordström, q² = 5/8",
          kerrShadowProgradeEdge: "Bordo dell'ombra di Kerr, a* = 0,9, lato co-rotante (α < 0)",
          kerrShadowRetrogradeEdge: "Bordo dell'ombra di Kerr, a* = 0,9, lato contro-rotante (α > 0)",
          radialInfall: "Caduta radiale libera — Schwarzschild da r = 10M",
          kerrNewmanInclined: "Orbita inclinata di una particella massiva — Kerr–Newman a = 0,7, q = 0,2"
        },
        measurements: {
          normalization: "Errore massimo di normalizzazione",
          relativeEnergy: "ΔE relativo massimo",
          relativeAngularMomentum: "ΔL_z relativo massimo",
          analyticalRadius: "Errore relativo massimo di r rispetto alla forma chiusa r(τ)",
          analyticalCoordinateTime: "Errore relativo massimo di t rispetto alla forma chiusa t(τ)",
          convergenceOrder: "Ordine osservato p = log₂[e(2h)/e(h)]",
          carterConstant: "Δ𝒬 di Carter massimo, scalato su max(1, |𝒬₀|)",
          computationError: "Calcolo interrotto da un errore"
        }
      },
      codeComparison: {
        title: "Confronto con codici pubblici",
        intro: "Il simulatore web è affiancato a codici pubblici affermati per geodetiche in Kerr e ray tracing relativistico. La prima tabella confronta scopo e metodo; la seconda affianca i numeri di accuratezza e prestazioni pubblicati dagli autori di ciascun codice a quelli misurati in questa pagina. Non è stata eseguita nessuna misura comparativa sugli stessi problemi.",
        sourcesNote: "Dati tratti dai repository e dagli articoli originali, consultati il 18 ottobre 2026.",
        tableLabel: "Confronto tra codici",
        columns: {
          code: "Codice",
          integration: "Integrazione e passo",
          coordinates: "Coordinate",
          shadow: "Ombra e immagini",
          kerrNewman: "Kerr–Newman"
        },
        rows: {
          thisCode: {
            name: "Questo simulatore",
            meta: "JavaScript nel browser · MIT",
            integration: "RK4 classico a passo fisso; simboli di Christoffel da derivate analitiche della metrica",
            coordinates: "Boyer–Lindquist",
            shadow: "Contorno dell'ombra α(β) dalle orbite fotoniche sferiche, disegnato nella pagina per un osservatore lontano; tabella di lensing 1D equatoriale (fotone catturato o sfuggito)",
            kerrNewman: "Metrica sì; particelle neutre"
          },
          einsteinpy: {
            meta: "Python · MIT",
            integration: "Simplettico FANTASY (ordine 2–8) a passo fisso; le tolleranze generano solo avvisi",
            coordinates: "Boyer–Lindquist",
            shadow: "Ombra solo per Schwarzschild",
            kerrNewman: "Metrica sì; forza di Lorentz nella classe KerrNewman, non nel modulo Geodesic"
          },
          gyoto: {
            meta: "C++, interfacce Python e Yorick · GPL-3.0+",
            integration: "Runge–Kutta–Fehlberg 7(8) a passo adattivo (predefinito, Boost.odeint)",
            coordinates: "Boyer–Lindquist, Kerr–Schild",
            shadow: "Immagini e spettri dal piano dello schermo (α, β)",
            kerrNewman: "Non nel repository principale; ha Reissner–Nordström"
          },
          geokerr: {
            meta: "FORTRAN 77 · nessuna licenza dichiarata",
            integration: "Semi-analitico: integrali ellittici di Carlson, senza integrazione passo-passo",
            coordinates: "Boyer–Lindquist",
            shadow: "Geodetiche dal piano dello schermo (α, β) o dalle costanti del moto; ombra illustrata nell'articolo",
            kerrNewman: "No: solo Kerr"
          },
          gray2: {
            meta: "C e OpenCL, su GPU e CPU · GPL-3.0",
            integration: "RK4 classico (predefinito); test di convergenza a passo fisso",
            coordinates: "Kerr–Schild cartesiane",
            shadow: "Integratore di geodetiche; calcolo dell'ombra non trovato nelle fonti consultate",
            kerrNewman: "No: solo Kerr"
          },
          raptor: {
            meta: "C con OpenMP · GPL-3.0",
            integration: "RK4, RK2 o Verlet; passo adattato a posizione e velocità",
            coordinates: "Boyer–Lindquist e Kerr–Schild, anche in forma modificata",
            shadow: "Immagini con trasporto radiativo da una griglia della camera (α, β)",
            kerrNewman: "No: Kerr senza carica"
          }
        },
        metricsTitle: "Numeri dichiarati e misurati",
        metricsIntro: "Per gli altri codici sono riportati i valori pubblicati dai loro autori, copiati come sono scritti e con la posizione esatta nella fonte; per questo simulatore i valori sono misurati in questa pagina. Problemi di prova, passi, tolleranze e hardware sono diversi: i numeri dicono che cosa ciascun metodo ottiene nelle condizioni indicate, non stilano una classifica.",
        metricsColumns: {
          code: "Codice",
          quantity: "Grandezza",
          value: "Valore",
          conditions: "Condizioni",
          source: "Fonte"
        },
        measuring: "misura in corso…",
        measuredHere: "misurato in questa pagina (validazione)",
        measuredOnDevice: "misurato sul tuo dispositivo",
        metrics: {
          ownOrder: {
            quantity: "Ordine di convergenza osservato",
            conditions: "Caduta radiale in Schwarzschild, passi 0,02 e 0,01, contro la soluzione in forma chiusa"
          },
          ownAnalyticError: {
            quantity: "Errore relativo massimo su r(τ)",
            conditions: "Caduta radiale in Schwarzschild da r = 10M, passo 0,01, 1200 passi"
          },
          ownEnergyDrift: {
            quantity: "Variazione relativa massima dell'energia E",
            conditions: "Particella massiva su orbita inclinata in Kerr–Newman (a = 0,7, Q = 0,2), passo 0,01, 2000 passi"
          },
          ownCarterDrift: {
            quantity: "Variazione massima della costante di Carter, scalata su max(1, |𝒬₀|)",
            conditions: "Stessa orbita inclinata in Kerr–Newman, passo 0,01, 2000 passi"
          },
          ownStepTime: {
            quantity: "Tempo per passo RK4 di un raggio",
            conditions: "Fotone in Kerr–Newman, 2000 passi da 0,01 dopo un'esecuzione di riscaldamento; ogni passo include i controlli degli invarianti; JavaScript nel browser, dipende da dispositivo e browser"
          },
          fantasyCircular: {
            quantity: "Conservazione delle costanti del moto su orbite circolari",
            value: "alla precisione di macchina",
            conditions: "Integratore FANTASY usato da EinsteinPy; ISCO in Schwarzschild e orbita circolare in Kerr con a = 0,5; nessun valore numerico riportato"
          },
          fantasyOrder: {
            quantity: "Ordine di convergenza dell'errore sulla costante di Carter",
            conditions: "Schemi FANTASY di secondo e quarto ordine su un'orbita generica in Kerr con a = 0,5; pendenze confrontate con le rette Δt² e Δt⁴"
          },
          gyotoInvariants: {
            quantity: "Conservazione delle costanti K₁ e K₂ (Walker–Penrose)",
            conditions: "GYOTO 2.0, geodetiche nulle specifiche in Kerr, parametri d'integrazione predefiniti; la fonte non dice se l'errore è relativo o assoluto"
          },
          gyotoImageTime: {
            quantity: "Tempo di calcolo di un'immagine",
            conditions: "1000 × 1000 pixel, osservatore a r = 100 M, un core di un Intel Core 2 Duo a 2,4 GHz; versione del 2011"
          },
          geokerrDigits: {
            quantity: "Cifre significative concordi tra le due inversioni (I_μ = I_u)",
            conditions: "Verifica interna della soluzione semi-analitica \"in tutti i casi\"; nessuna integrazione a passi"
          },
          geokerrSpeedup: {
            quantity: "Accelerazione rispetto all'integrazione numerica",
            conditions: "Contro un integratore Bulirsch–Stoer degli autori; dipende soprattutto dall'applicazione; hardware non indicato"
          },
          gray2Order: {
            quantity: "Ordine di convergenza osservato",
            conditions: "Errore sulla normalizzazione u² per sei orbite fotoniche sferiche instabili in Kerr con soluzione analitica, Δλ da 1/4 a 1/1024; ordine letto dalle pendenze"
          },
          gray2StepCpu: {
            quantity: "Tempo per passo RK4 di un raggio",
            conditions: "Doppia precisione, coordinate di Kerr–Schild, CPU mobile Intel i7-3720QM (4 core); raggi da r = 1024M verso a = 0,999M"
          },
          gray2StepGpu: {
            quantity: "Tempo per passo RK4 di un raggio",
            conditions: "Stesso test in doppia precisione su una GPU NVIDIA Titan Black"
          },
          raptorOrder: {
            quantity: "Ordine di convergenza degli errori su E, L e Q",
            conditions: "Geodetica in Kerr con a = 0,998 e inclinazione 90°; norme L1 al tempo finale confrontate con rette di pendenza −2 e −4"
          },
          raptorCpu: {
            quantity: "Geodetiche integrate al secondo",
            conditions: "Trasporto radiativo in uno snapshot GRMHD (non solo geodetiche), 512 × 512 pixel, RK2, passo 0,03, precisione singola; 10 core Intel i7-6950X a 3,0 GHz"
          },
          raptorGpu: {
            quantity: "Geodetiche integrate al secondo",
            conditions: "Stesso test su una GPU GeForce GTX 1080"
          },
          raptorCrossCode: {
            quantity: "Discrepanza relativa del flusso totale tra codici (verifica incrociata EHT)",
            conditions: "Cinque test d'immagine standard; sette codici: BHOSS, GRTRANS, IPOLE, ODYSSEY, RAIKOU, RAPTOR e VRT2"
          }
        },
        differencesTitle: "Differenze principali",
        differences: {
          scopeTitle: "Scopo",
          scopeText: "GYOTO e RAPTOR producono immagini per la ricerca; GRay2 è un integratore di geodetiche per GPU e CPU; geokerr ed EinsteinPy forniscono geodetiche come libreria. Questo simulatore è didattico: rende ispezionabili nel browser metrica, inversa, derivate e simboli di Christoffel, e non include trasporto radiativo.",
          methodTitle: "Metodo d'integrazione",
          methodText: "Qui RK4 classico a passo fisso avanza il sistema del primo ordine per \\((x^\\mu,v^\\mu)\\), senza stima dell'errore locale; anche GRay2 usa per default RK4 classico, ma in coordinate di Kerr–Schild cartesiane. geokerr evita l'integrazione passo-passo con integrali ellittici; GYOTO usa per default un Runge–Kutta–Fehlberg adattivo; RAPTOR adatta il passo a posizione e velocità; EinsteinPy usa un integratore simplettico hamiltoniano.",
          kerrNewmanTitle: "Carica del buco nero",
          kerrNewmanText: "Tra i codici confrontati, solo questo simulatore ed EinsteinPy accettano la carica \\(Q\\) insieme alla rotazione, cioè la metrica di Kerr–Newman; nel repository principale GYOTO offre la carica solo senza rotazione (Reissner–Nordström), mentre geokerr, GRay2 e RAPTOR sono descritti per Kerr. Questo simulatore integra particelle neutre; la classe KerrNewman di EinsteinPy include anche la forza di Lorentz su una particella carica, che il suo modulo Geodesic non usa.",
          coordinatesTitle: "Coordinate e orizzonte",
          coordinatesText: "Questo simulatore usa soltanto Boyer–Lindquist, singolari all'orizzonte, e si arresta a un margine dall'orizzonte esterno. GYOTO, GRay2 e RAPTOR offrono coordinate di Kerr–Schild, regolari attraverso l'orizzonte.",
          shadowTitle: "Ombra e lensing",
          shadowText: "geokerr, GYOTO e RAPTOR partono dal piano dell'immagine \\((\\alpha,\\beta)\\). Qui il contorno dell'ombra \\(\\alpha(\\beta)\\) visto da un osservatore lontano è calcolato dalle orbite fotoniche sferiche di Kerr–Newman e disegnato sotto la visualizzazione geodetica, per l'inclinazione scelta, senza tracciare raggi; la tabella di lensing del 3D è unidimensionale ed equatoriale: una deflessione per angolo, senza dipendenza dall'inclinazione; ne ricava l'immagine primaria e quella secondaria di ogni stella, non quelle di ordine superiore."
        }
      },
      limitationsTitle: "Limiti del simulatore 2D",
      limitationsIntro: "Questi limiti riguardano il simulatore 2D. Il simulatore 3D integra le stesse equazioni con lo stesso solver, quindi valgono anche per lui, tranne le condizioni iniziali equatoriali: può partire da qualsiasi latitudine e in qualsiasi direzione.",
      webScopeTitle: "Modello fisico",
      beyondScopeTitle: "Coordinate ed effetti esclusi",
      testParticleTitle: "Approssimazione di particella di prova",
      testParticleText: "La particella non modifica lo spaziotempo di Kerr–Newman: backreaction, self-force e reazione di radiazione non sono incluse.",
      stationaryGeometryTitle: "Geometria stazionaria fissata",
      stationaryGeometryText: "Non è un'evoluzione di relatività numerica di uno spaziotempo dinamico.",
      neutralParticlesTitle: "Particelle di prova neutre",
      neutralParticlesText: "Il simulatore web integra geodetiche senza forza di Lorentz.",
      equatorialConditionsTitle: "Condizioni iniziali equatoriali",
      equatorialConditionsText: "Nel simulatore 2D si impongono \\(\\theta_0=\\pi/2\\) e \\(v^\\theta_0=0\\); lo stato coordinato completo viene integrato e la conservazione del piano è monitorata numericamente.",
      coordinatesTitle: "Coordinate di Boyer–Lindquist",
      coordinatesText: "Sono naturali per la geometria stazionaria di Kerr–Newman ma presentano una singolarità coordinata agli orizzonti; il solver si arresta vicino all'orizzonte esterno e non implica che la particella termini fisicamente lì.",
      coordinatePlotTitle: "Visualizzazione coordinata",
      coordinatePlotText: "Il grafico \\(x=r\\cos\\phi\\), \\(y=r\\sin\\phi\\) non è un embedding euclideo dello spaziotempo curvo, e non lo è nemmeno la scena 3D.",
      theoryTitle: "Fondamenti teorici",
      theoryIntro: "«Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric» parte da massa, carica e momento angolare e arriva alla metrica di Kerr–Newman attraverso Einstein–Maxwell, Reissner–Nordström, Kerr e le coordinate di Boyer–Lindquist. Tratta anche orizzonti, ergoregione, geodetiche e integrazione numerica.",
      theoryDocumentLabel: "PDF in inglese · 86 pagine",
      theoryDocumentDescription: "Documenta le formule, le convenzioni, le unità e le quantità fisiche effettivamente utilizzate dal simulatore.",
      demoEyebrow: "Simulatore 2D",
      demoTitle: "Geodetiche equatoriali di Kerr–Newman",
      demoIntro: "La geometria viene aggiornata immediatamente; la geodetica viene ricalcolata soltanto premendo Esegui simulazione.",
      controlsTitle: "Parametri e condizioni iniziali",
      physicalUnits: "Fisiche",
      geometrizedUnits: "Geometrizzate",
      unitsStatement: "Unità geometrizzate: G = c = 4πε₀ = 1. L'integrazione usa inoltre M = 1.",
      massLabelPhysical: "Massa M (M☉)",
      massLabelGeometrized: "Massa geometrizzata M (km)",
      chargeLabelPhysical: "Carica Q (C)",
      chargeLabelGeometrized: "Carica geometrizzata Q (km)",
      angularMomentumLabelPhysical: "Momento angolare J (kg·m²/s)",
      angularMomentumLabelGeometrized: "Momento angolare geometrizzato J (km²)",
      massEquivalent: "Equivalente in kg",
      testObject: "Oggetto di prova",
      photon: "Fotone",
      massiveParticle: "Particella massiva",
      preset: "Preset",
      customOption: "Personalizzata",
      activePreset: "Preset attivo",
      customConfiguration: "Configurazione personalizzata",
      advancedSettings: "Impostazioni avanzate",
      initialRadius: "Raggio iniziale r₀ / M",
      specificEnergy: "Energia specifica E",
      axialMomentum: "Momento angolare assiale L_z / M",
      impactParameter: "Parametro d'impatto b = L_z/E",
      radialDirection: "Direzione radiale",
      ingoing: "Entrante",
      outgoing: "Uscente",
      runSimulation: "Esegui simulazione",
      geometryLive: "Le proprietà geometriche sono aggiornate. Premi Esegui simulazione per reintegrare la traiettoria.",
      initialConditionsChanged: "Le condizioni iniziali sono cambiate. Premi Esegui simulazione per calcolare la nuova traiettoria.",
      presets: {
        photonInclined: "Fotone inclinato — Kerr (lat. 20°, az. 100°, elev. 30°)",
        massiveInclined: "Orbita massiva inclinata — nord (lat. 23°, az. 110°, elev. 20°)",
        massiveInclinedSchwarzschild: "Orbita massiva inclinata — Schwarzschild (senza spin)",
        photonCircular: "Fotone circolare — Schwarzschild r = 3M",
        photonCapture: "Cattura fotonica — Kerr a* = 0,7",
        photonScattering: "Scattering fotonico — Schwarzschild",
        massiveCircular: "Orbita massiva circolare — Schwarzschild r = 8M",
        massiveInfall: "Caduta massiva — Kerr a* = 0,7",
        massiveFlyby: "Flyby massivo — Schwarzschild",
        massiveChargedInfall: "Caduta massiva — Reissner-Nordström q* = 0,9",
        massiveIscoPrograde: "Orbita massiva all'ISCO — Kerr a* = 0,7 (prograda)",
        massiveIscoRetrograde: "Orbita massiva all'ISCO — Kerr a* = 0,7 (retrograda)",
        photonSpherePrograde: "Fotone alla sfera fotonica — Kerr a* = 0,7 (prograda)",
        photonSphereRetrograde: "Fotone alla sfera fotonica — Kerr a* = 0,7 (retrograda)"
      },
      currentSpacetime: "Spaziotempo corrente",
      propertiesTitle: "Proprietà del buco nero",
      massProperty: "M",
      chargeProperty: "Q",
      angularMomentumProperty: "J",
      spinLength: "a = J/M",
      dimensionlessSpin: "a*",
      outerHorizon: "Orizzonte esterno r₊",
      innerHorizon: "Orizzonte interno r₋",
      staticLimit: "Limite statico equatoriale",
      extremality: "M² − a² − Q²",
      isco: "ISCO equatoriale",
      photonOrbit: "Orbita/regione fotonica equatoriale",
      notAvailable: "Non disponibile nel simulatore web",
      horizonAbsent: "Assente",
      prograde: "prograda",
      retrograde: "retrograda",
      overExtremalWarning: "I parametri selezionati sono sovra-estremali: M² < a² + Q². Non descrivono un buco nero con orizzonte degli eventi; la visualizzazione degli orizzonti è disattivata.",
      metricTitle: "Metrica corrente",
      metricCoordinates: "Elemento di linea completo in coordinate di Boyer–Lindquist, con segnatura (−+++).",
      visualizationTitle: "Visualizzazione geodetica equatoriale — θ = π/2",
      visualizationNote: "Proiezione coordinata di Boyer–Lindquist x = r cosφ, y = r sinφ; non è un embedding euclideo dello spaziotempo curvo.",
      shadowPanel: {
        title: "Ombra vista da un osservatore lontano — α(β)",
        navLabel: "Ombra del buco nero",
        note: "Coordinate celesti di Bardeen (α, β) sul piano dello schermo, in unità di M. Il bordo è formato dai fotoni che sfiorano le orbite fotoniche sferiche di Kerr–Newman: è calcolato dal modulo fisico, senza ray tracing.",
        inclination: "Inclinazione dell'osservatore θₒ rispetto all'asse di rotazione",
        canvasLabel: "Contorno dell'ombra α(β) sul piano dello schermo",
        edge: "Bordo dell'ombra",
        schwarzschild: "Schwarzschild, raggio 3√3 M",
        horizontalRange: "Estensione orizzontale α",
        height: "Altezza",
        centerShift: "Spostamento orizzontale del centro",
        photonOrbits: "Raggi delle orbite fotoniche sferiche rₚ",
        noShadow: "Nessun contorno per questi parametri: lo spaziotempo non ha orizzonte, oppure è esattamente estremale con rotazione."
      },
      trajectory: "Traiettoria",
      initialPoint: "Punto iniziale",
      outerEventHorizon: "Orizzonte esterno",
      innerEventHorizon: "Orizzonte interno",
      ergoregion: "Regione ergodica equatoriale",
      numericalChecks: "Controlli numerici",
      liveChecksIntro: "Diagnostica della traiettoria selezionata e calcolata dall'utente.",
      normalizationError: "Errore di normalizzazione massimo",
      energyChange: "ΔE relativo massimo",
      momentumChange: "ΔL_z relativo massimo",
      thetaDrift: "Drift equatoriale massimo |θ − π/2|",
      stopReason: "Arresto integrazione",
      calculationDetails: "Dettagli di calcolo",
      currentMetric: "Metrica al punto iniziale",
      inverseMetric: "Metrica inversa al punto iniziale",
      initialVector: "Quadrivelocità/quadrivettore iniziale",
      integrationParameters: "Parametri d'integrazione",
      firstRk4Step: "Primo passo RK4 dallo stato iniziale",
      calculationCoordinates: "coordinate",
      calculationState: "stato",
      calculationIntegrator: "integratore",
      calculationStep: "passo",
      calculationMaximumInterval: "intervallo affine/di tempo proprio massimo",
      calculationCompletedInterval: "intervallo completato",
      calculationStoredPoints: "punti della traiettoria memorizzati",
      christoffelDetails: "Simboli di Christoffel non nulli al punto iniziale",
      backToProjects: "Torna a Projects",
      initialConditionError: "Condizione iniziale non valida",
      simulationReady: "Simulazione completata.",
      canvasFallback: "Grafico della geodetica equatoriale",
      unitsSelectorLabel: "Selettore delle unità",
      errors: {
        invalidConfiguration: "Inserisci parametri numerici finiti e condizioni iniziali valide.",
        invalidLocalConditions: "Posizione, angoli o velocità locale non validi.",
        invalidLocalFrame: "Il riferimento locale ZAMO non è disponibile in questa posizione.",
        coordinateAxis: "Posizione troppo vicina all’asse polare: limite numerico delle coordinate.",
        outerHorizon: "Posizione troppo vicina all’orizzonte esterno.",
        singularState: "Posizione troppo vicina alla singolarità.",
        localPrecision: "Velocità o energia troppo estreme per mantenere la precisione numerica della normalizzazione.",
        invalidMass: "La massa deve essere finita e positiva.",
        invalidMetric: "Stato della metrica di Boyer–Lindquist singolare o non valido.",
        nonInvertibleMetric: "La metrica non è invertibile.",
        nonRealRadialVelocity: "I valori selezionati di E e L_z non producono una velocità radiale reale in r₀.",
        insideOuterHorizon: "r₀ deve trovarsi all'esterno dell'orizzonte esterno nelle coordinate di Boyer–Lindquist.",
        unexpected: "Errore numerico inatteso. Controllare parametri e condizioni iniziali."
      },
      convergence: {
        order: "Ordine osservato (passi h, 2h, 4h)",
        error: "Errore della posizione a parità di λ",
        upperBound: "limite superiore",
        interval: "Intervallo confrontato",
        points: "punti",
        pending: "Calcolo in corso…",
        unavailable: "Stima non disponibile",
        chartTitle: "Differenza tra passi successivi",
        chartDesc: "Differenza massima della posizione tra le corse a passo h e 2h e tra le corse a passo 2h e 4h, su scala logaritmica, con la retta di pendenza 4 attesa per RK4.",
        validationChartTitle: "Errore al variare del passo",
        validationChartDesc: "Errore del raggio finale rispetto alla soluzione esatta per i passi 0,08, 0,04, 0,02 e 0,01, su scala logaritmica, con la retta di pendenza 4 attesa per RK4.",
        stepAxis: "passo h",
        differenceAxis: "differenza (M)",
        errorAxis: "errore (M)",
        slope: "pendenza 4",
        legend: "Punti: valori calcolati; tratteggio: pendenza 4, attesa per RK4.",
        reasons: {
          roundOff: "Le differenze tra i passi sono al livello dell'arrotondamento: l'errore di troncamento è trascurabile, come sulle orbite circolari esatte, e il valore mostrato è un limite superiore.",
          orderOutOfRange: "L'ordine osservato è lontano da 4, quindi la stima di Richardson non è affidabile per questa traiettoria.",
          stopMismatch: "Le corse con passi diversi si arrestano per motivi diversi: le traiettorie differiscono qualitativamente e la stima non è affidabile.",
          tooShort: "La traiettoria è troppo breve per confrontare le corse su almeno due punti."
        }
      },
      stopReasons: {
        coordinateAxis: "Arresto al limite delle coordinate polari: non è una cattura fisica",
        maximumInterval: "Intervallo massimo raggiunto",
        maximumSteps: "Numero massimo di passi raggiunto prima della fine dell'intervallo",
        outerHorizon: "Arresto a un margine di sicurezza (0,12 M) appena fuori dall'orizzonte: le coordinate di Boyer–Lindquist diventano singolari proprio lì, non è possibile integrare oltre in modo affidabile",
        singularState: "Avvicinamento allo stato singolare",
        escapedToLarge: "Fuga a grande distanza: raggiunto il raggio di fuga impostato",
        invalidMetric: "Stato metrico singolare o non valido",
        steppedPastCenter: "Arresto: un passo d'integrazione ha scavalcato r = 0. Il passo fisso è troppo lungo per questo moto, vicino a una singolarità senza orizzonte o a energia molto alta",
        nonFinite: "Valori numerici non finiti"
      }
    },
    cv: {
      eyebrow: "CV / Resume",
      title: "CV accademico",
      intro: "Una sintesi del percorso accademico, della ricerca e dei principali progetti. Il PDF completo resta disponibile per il download.",
      downloadDisabled: "PDF CV non ancora caricato",
      downloadCv: "Scarica CV",
      educationTitle: "Education",
      distinctionsTitle: "Risultati accademici",
      researchTitle: "Progetti di ricerca in corso",
      researchLines: [
        {
          meta: "2026 – in corso · Supervisione della prof.ssa Noemi Frusciante",
          title: "Buchi neri in gravità modificata e parametrizzazione di Rezzolla–Zhidenko",
          description: "Lavoro preparatorio a uno studio di famiglie di azioni di gravità modificata le cui soluzioni di buco nero si descrivono con la parametrizzazione di Rezzolla–Zhidenko. Una prima nota, completata, mostra che nella parametrizzazione troncata a un ordine qualsiasi le equazioni di Einstein nel vuoto ammettono soltanto Schwarzschild: coefficienti di deviazione non nulli richiedono un'altra azione. Una seconda nota, in corso, estende a metriche statiche e sfericamente simmetriche la costruzione di Emparan e Martínez per la fusione degli orizzonti nel limite di rapporto di massa estremo, con le correzioni al primo ordine attorno a Schwarzschild e le condizioni sotto cui descrive una fusione reale in gravità modificata.",
          notes: ["truncated-rezzolla-zhidenko-vacuum", "emr-horizon-mergers-null-geodesics"]
        },
        {
          meta: "2026 – in corso · Supervisione del dott. Lorenzo Ubaldi",
          title: "QED scalare e polarizzazione del vuoto in de Sitter",
          description: "Ho estratto il contributo di ordine e² alla corrente scalare di Schwinger regolarizzata con Pauli-Villars. Ho poi ricavato in de Sitter il coefficiente logaritmico universale del controtermine δ₃ con il metodo del kernel del calore e usato la risposta lineare della corrente per fissare una sottrazione finita per il profilo elettrico scelto.",
          notes: ["order-e0-scalar-function-f-phi", "de-sitter-scalar-vacuum-polarization"]
        }
      ],
      skillsTitle: "Technical skills",
      projectsTitle: "Progetti selezionati",
      courseworkTitle: "Corsi",
      completedCourseworkTitle: "Corsi completati",
      currentCourseworkTitle: "Corsi in corso",
      plannedCourseworkTitle: "Corsi pianificati — Terzo anno",
      gradeHonours: "30/30 e lode",
      gradeFull: "30/30",
      activitiesTitle: "Attività accademiche / scuole",
      schoolTitle: "Physics in Ljubljana 2026",
      schoolDetails: "International Summer School, Ljubljana, 5–11 luglio 2026.",
      outreachTitle: "PONYS — Physics and Optics Naples Young Students",
      outreachDetails: "Science communicator dal 2026: partecipante e organizzatore di «Physics in Fabula», eventi in librerie e biblioteche in cui i concetti di fisica sono spiegati ai bambini attraverso le fiabe.",
      languagesTitle: "Languages",
      languagesText: "Italiano — madrelingua; inglese — fluente (IELTS 8).",
      additionalTitle: "Additional interests",
      additionalText: "Scacchi; storia; LLM.",
      curiositiesTitle: "Curiosità su di me",
      curiositiesText: "Socio di Mensa Italia dal 2025, con un QI di 151 (99,97° percentile).",
      viewProject: "Apri progetto"
    },
    contact: {
      eyebrow: "Contact",
      title: "Contact",
      intro: "Per contatti accademici o informazioni sui progetti, puoi usare una delle email qui sotto o visitare il mio profilo GitHub.",
      academicEmail: "Academic email",
      personalEmail: "Personal email"
    },
    articleFourier: {
      eyebrow: "Articolo di esempio",
      title: "Serie di Fourier",
      date: "Data placeholder",
      abstract: "Un esempio compatto di articolo scientifico con formule LaTeX, codice Python e struttura modificabile.",
      section1Title: "Idea generale",
      section1Text: "Le serie di Fourier descrivono funzioni periodiche come combinazioni di seni e coseni. Per una funzione con periodo \\(2\\pi\\), una forma comune e:",
      section2Title: "Coefficienti",
      section2Text: "I coefficienti misurano quanto ogni modo armonico contribuisce alla funzione. In notazione reale:",
      section3Title: "Esempio computazionale",
      section3Text: "Un semplice script puo approssimare un'onda quadra sommando armoniche dispari.",
      section4Title: "Perche e utile",
      section4Text: "Le serie di Fourier collegano analisi matematica e fisica: compaiono nello studio delle onde, della conduzione del calore, dei segnali e dei metodi numerici."
    },
    lists: {
      researchInterests: ["Fisica teorica", "Relatività generale e fisica dei buchi neri", "Teoria quantistica dei campi", "Teoria quantistica dei campi in spaziotempo curvo", "Cosmologia", "Fisica matematica"],
      fourierTags: ["Analisi", "Fisica matematica", "Python"]
    },
    skills: {
      Physics: ["Elettromagnetismo", "Relatività generale", "Cosmologia", "Analisi dati di laboratorio"],
      Mathematics: ["Geometria differenziale", "Algebra lineare", "Metodi matematici per la fisica"],
      Programming: ["Python", "JavaScript", "HTML", "CSS"],
      "Python Libraries": ["NumPy", "SciPy", "Matplotlib", "Pandas", "SymPy"],
      Tools: ["LaTeX", "GitHub", "Jupyter Notebook"],
      Languages: ["Italiano", "Inglese"]
    },
    projectItems: [
      {
        id: "pendolo-semplice-numerico",
        title: "Pendolo semplice non lineare",
        short: "Simulazione numerica del moto di un pendolo semplice senza approssimazione per piccoli angoli.",
        detail: "L'equazione non lineare viene integrata numericamente per studiare posizione, velocità e accelerazione angolare nel tempo.",
        type: "Simulazione numerica",
        tech: ["Python", "NumPy", "SciPy", "Matplotlib", "Jupyter"],
        status: "Disponibile",
        url: "projects/pendolo-semplice-numerico.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Pendolo-semplice",
        preview: "Nonlinear pendulum",
        overview: "Il progetto collega il modello fisico del pendolo semplice alla sua implementazione computazionale. Mantiene il termine non lineare sin(θ), così da descrivere anche oscillazioni per cui l'approssimazione armonica non è più adeguata.",
        method: "L'equazione θ''(t) + (g/L) sin(θ(t)) = 0 viene riscritta come un sistema del primo ordine e integrata con scipy.integrate.solve_ivp a partire dall'angolo e dalla velocità angolare iniziali.",
        results: [
          "Calcolo della posizione angolare θ(t).",
          "Calcolo della velocità angolare ω(t).",
          "Calcolo dell'accelerazione angolare α(t) = −(g/L) sin(θ).",
          "Generazione di tre grafici separati, disponibili nella repository."
        ],
        requirements: "Python con NumPy, SciPy e Matplotlib; Jupyter è necessario soltanto per aprire ed eseguire il notebook."
      },
      {
        id: "pendolo-piccole-oscillazioni",
        title: "Pendolo per piccole oscillazioni",
        short: "Studio analitico del pendolo nel limite delle piccole oscillazioni.",
        detail: "L'approssimazione sin(θ) ≈ θ trasforma il sistema in un oscillatore armonico e permette di descriverne analiticamente il moto e il periodo.",
        type: "Modello analitico",
        tech: ["Python", "NumPy", "Matplotlib", "Jupyter"],
        status: "Disponibile",
        url: "projects/pendolo-piccole-oscillazioni.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Pendolo-semplice",
        preview: "Small oscillations",
        overview: "Il progetto studia il pendolo semplice nel regime in cui l'angolo, espresso in radianti, è sufficientemente piccolo da rendere valida la linearizzazione del seno.",
        method: "Usando sin(θ) ≈ θ, l'equazione diventa θ''(t) + (g/L)θ(t) = 0. La soluzione è armonica, con frequenza naturale √(g/L) e periodo T = 2π√(L/g), determinati insieme alle condizioni iniziali.",
        results: [
          "Soluzione analitica per posizione, velocità e accelerazione angolare.",
          "Calcolo del periodo proprio del pendolo.",
          "Grafici delle tre grandezze dinamiche.",
          "Base per confrontare il modello linearizzato con quello non lineare."
        ],
        requirements: "Python con NumPy e Matplotlib; Jupyter è necessario soltanto per aprire ed eseguire il notebook."
      },
      {
        id: "derivate-simboliche",
        title: "Derivate simboliche in Python",
        short: "Esempi guidati di derivazione simbolica con dipendenze funzionali esplicite.",
        detail: "Uno strumento didattico basato su SymPy per derivate ordinarie, parziali, composte e termini dell'equazione di Eulero-Lagrange.",
        type: "Calcolo simbolico",
        tech: ["Python", "SymPy"],
        status: "Disponibile",
        url: "projects/derivate-simboliche.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/strumenti-calcolo",
        preview: "Symbolic derivatives",
        overview: "Il progetto mostra come usare Python come supporto allo studio dei metodi matematici, distinguendo chiaramente variabili indipendenti, funzioni e dipendenze funzionali.",
        method: "SymPy permette di definire simboli, funzioni non specificate e derivate formali. Lo script usa symbols(), Function() e diff() per mantenere leggibile il legame tra notazione matematica e implementazione.",
        results: [
          "Derivate prime e seconde di una funzione di una variabile.",
          "Derivate parziali e miste di una funzione di più variabili.",
          "Derivata totale di una funzione composta V(q(t)).",
          "Costruzione dei termini simbolici dell'equazione di Eulero-Lagrange."
        ],
        requirements: "Python e SymPy; lo script può essere eseguito direttamente dal terminale senza input interattivo."
      },
      {
        id: "lambda-cdm",
        tier: "featured",
        featuredRank: 3,
        title: "ΛCDM",
        short: "Progetto didattico che calcola e visualizza l'evoluzione di un modello Lambda-CDM in funzione del fattore di scala a.",
        detail: "Confronta il parametro di Hubble normalizzato con quello fisico e mostra i contributi di radiazione, barioni, materia oscura fredda, materia totale e costante cosmologica.",
        type: "Modello cosmologico",
        tech: ["Python", "NumPy", "Matplotlib"],
        status: "Disponibile",
        url: "projects/lambda-cdm.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/LambdaCDM",
        preview: "ΛCDM",
        overview: "Il progetto calcola e visualizza l'evoluzione di un modello Lambda-CDM in funzione del fattore di scala a, confrontando il parametro di Hubble normalizzato con quello fisico.",
        method: "Usa la prima equazione di Friedmann nella forma normalizzata E²(a) = H²(a)/H0², includendo i contributi di radiazione, barioni, materia oscura fredda, curvatura e costante cosmologica, e calcola direttamente H²(a) = H0² E²(a).",
        results: [
          "Determina l'uguaglianza radiazione-materia.",
          "Determina l'uguaglianza materia-costante cosmologica.",
          "Calcola numericamente la transizione dall'espansione decelerata a quella accelerata.",
          "Genera un grafico di E(a) e un grafico del parametro di Hubble fisico H(a), con i relativi contributi frazionari."
        ],
        requirements: "Python 3 con NumPy e Matplotlib."
      },
      {
        id: "secondbrain-agent-ecosystem",
        tier: "featured",
        featuredRank: 4,
        title: "Second Brain Agent Ecosystem",
        tech: ["Python", "Node.js", "Qdrant", "MCP", "Ruflo", "CAO"],
        status: "Release candidate",
        url: "projects/secondbrain-agent-ecosystem.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/secondbrain-agent-ecosystem",
        repositoryAction: true,
        preview: "Second Brain",
        short: "Ambiente locale per macOS che integra organizzazione della conoscenza, ricerca semantica e collaborazione tra agenti AI.",
        detail: "Una dashboard riunisce il Librarian documentale, la ricerca nel Second Brain e team Claude–Codex–Antigravity coordinati tramite Ruflo e CLI Agent Orchestrator.",
        type: "Gestione della conoscenza e coordinamento agenti AI",
        overview: "Second Brain Agent Ecosystem integra un archivio locale di conoscenza con strumenti per consultarlo e coordinare attività di sviluppo. La dashboard macOS permette di seguire documenti, servizi e team; gli agenti accedono alle note canoniche attraverso un MCP in sola lettura. Il progetto integra strumenti e provider di terze parti e non è affiliato ai loro produttori.",
        method: "Il flusso documentale passa dall’ingestione al Librarian, il cui executor deterministico applica transazioni validate alle note canoniche. Qdrant ed embedding locali supportano la ricerca semantica senza chiamate ai provider AI. Nei team di sviluppo, la sessione coordinatrice è l’unico writer del progetto; Ruflo gestisce attività e memoria, mentre CAO esegue worker su snapshot redatti. La revisione privilegia un provider diverso dall’autore e segnala esplicitamente gli eventuali fallback non indipendenti.",
        results: ["Dashboard locale per consultare stato dei servizi, coda documentale e attività dei team.", "Librarian per elaborare documenti e aggiornare la conoscenza tramite transazioni validate.", "Ricerca semantica locale e consultazione di note e relazioni attraverso strumenti MCP in sola lettura.", "Coordinamento di Claude, Codex e Antigravity con ruoli delimitati e revisione tra provider."],
        requirements: "macOS, Python 3.12+, Node.js 20+, npm, un vault locale, CAO, tmux, Poppler e Tesseract. È richiesto almeno un client AI autenticato; almeno due provider per una revisione indipendente. VS Code è facoltativo. La ricerca usa calcolo locale, mentre le attività AI possono consumare la quota dei provider. La release candidate presenta verifiche ancora in sospeso, documentate nella repository."
      },
      {
        id: "mira",
        tier: "featured",
        featuredRank: 2,
        title: "MIRA — Modelling, Inference, Regression & Analysis",
        short: "Piattaforma web interattiva per l'analisi, la visualizzazione e il fitting di dati scientifici, accessibile anche a chi non conosce ancora Python o la programmazione scientifica.",
        detail: "Progettata e sviluppata congiuntamente e alla pari da Andrea Giannuzzi e Davide Alvino, mantiene un workflow orientato all'analisi scientifica.",
        type: "Piattaforma web di analisi scientifica",
        status: "Web app disponibile",
        url: "projects/mira.html",
        liveUrl: "https://mira.mira-fit-project.workers.dev/it/",
        preview: "MIRA",
        overview: "MIRA — Modelling, Inference, Regression & Analysis è una piattaforma web interattiva per l'analisi, la visualizzazione e il fitting di dati scientifici, progettata e sviluppata congiuntamente e alla pari da Andrea Giannuzzi e Davide Alvino. È pensata per rendere strumenti di analisi dati, normalmente utilizzati attraverso ambienti di programmazione, accessibili anche a chi non conosce ancora Python o la programmazione scientifica, mantenendo al tempo stesso un workflow adatto all'analisi scientifica.",
        method: "Il workflow integra analisi, visualizzazione e fitting in un ambiente orientato all'analisi scientifica, adatto sia a chi si avvicina a questi strumenti senza conoscere Python sia a chi cerca un flusso di lavoro scientifico.",
        results: [
          "Analisi e visualizzazione interattiva di dati scientifici.",
          "Fitting dei dati all'interno dello stesso workflow.",
          "Accesso agli strumenti anche senza conoscenze pregresse di Python, con un'impostazione adatta all'analisi scientifica."
        ],
        requirements: "Accesso tramite browser; non sono richieste conoscenze pregresse di Python."
      },
      {
        id: "kerr-newman-black-hole-simulator",
        tier: "featured",
        featuredRank: 1,
        title: "Kerr–Newman Black Hole Simulator",
        short: "Web demo interattiva per geodetiche equatoriali nella geometria di Kerr–Newman.",
        detail: "Costruisce metrica, derivate analitiche e simboli di Christoffel per integrare geodetiche nulle e timelike con RK4 direttamente nel browser, in una vista 2D e in una vista 3D con disco di accrescimento e lensing gravitazionale.",
        type: "Simulazione relativistica",
        tech: ["JavaScript", "Canvas 2D", "Relatività generale", "RK4"],
        status: "Simulatore 2D e 3D disponibile",
        url: "black-hole-simulator.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Kerr-Newman-Black-Hole-Simulator",
        repositoryAction: true,
        preview: "Kerr–Newman",
        overview: "La Web Demo visualizza il moto equatoriale di fotoni e particelle massive neutre in spaziotempi Schwarzschild, Reissner–Nordström, Kerr e Kerr–Newman.",
        method: "Il solver costruisce la metrica completa in coordinate di Boyer–Lindquist, la inverte numericamente, calcola derivate analitiche e simboli di Christoffel, quindi integra lo stato geodetico completo.",
        results: [
          "Parametri fisici e geometrizzati M, Q e J.",
          "Preset per orbite, cattura, scattering, caduta e flyby.",
          "Proprietà del buco nero, controlli di conservazione e dettagli tensoriali.",
          "Visualizzazione coordinata equatoriale responsive su Canvas 2D."
        ],
        requirements: "Browser moderno con JavaScript e Canvas 2D; nessun backend o processo di build."
      }
    ],
    researchItems: [
      {
        "id": "emr-horizon-mergers-null-geodesics",
        "title": "Geodetiche nulle e fusione degli orizzonti nel limite di rapporto di massa estremo",
        "summary": "Due note sulle fusioni frontali di buchi neri nel limite di rapporto di massa estremo, dalla costruzione geometrica dell’orizzonte alle espressioni analitiche degli integrali geodetici per una metrica di Rezzolla-Zhidenko.",
        "date": "15 novembre 2026",
        "status": "Progetto di ricerca in corso",
        "formatLabel": "Documento",
        "format": "PDF in inglese",
        "context": "Quando uno dei due buchi neri è molto più massiccio dell'altro, l'orizzonte della fusione si costruisce seguendo a ritroso le geodetiche nulle a partire dall'orizzonte finale, localmente planare: è la costruzione di Emparan e Martínez in Schwarzschild. Il problema è capire quali ipotesi servano per applicarla a una specifica teoria di gravità modificata. Insieme alla nota sulla parametrizzazione di Rezzolla-Zhidenko troncata, è un lavoro preparatorio per uno studio di famiglie di azioni di gravità modificata le cui soluzioni di buco nero si descrivono con la parametrizzazione di Rezzolla-Zhidenko. Lavoro svolto con la supervisione della prof.ssa Noemi Frusciante.",
        "contribution": "Ho ricavato le quadrature delle geodetiche nulle per metriche statiche, sfericamente simmetriche e asintoticamente piatte. Ho sviluppato le correzioni al primo ordine attorno a Schwarzschild tenendo conto degli estremi mobili degli integrali e ho esplicitato le condizioni per applicare la costruzione a una soluzione di gravità modificata.",
        "methods": [
          "Limite di Rindler dell'orizzonte del buco nero grande e gravità superficiale.",
          "Lagrangiana geodetica ricavata dall'azione della particella libera; integrali primi nel piano dell'orbita.",
          "Quadrature delle geodetiche nulle con condizioni al contorno nel futuro.",
          "Caustiche e generatori critici della superficie di fusione.",
          "Esempio: equazioni di campo della gravità f(R) metrica ricavate variazionalmente.",
          "Perturbazioni al primo ordine con estremi mobili: teorema della funzione implicita e regola di Leibniz."
        ],
        "results": [
          "Spostamento dell'orizzonte al primo ordine: δr_h = −r₀ a(r₀) = −r₀ b(r₀), che richiede a(r₀) = b(r₀).",
          "Variazione dei generatori critici q_c e q_* con il teorema della funzione implicita e la regola di Leibniz, includendo il contributo dell'estremo mobile anziché una divergenza apparente.",
          "Sei condizioni per applicare la costruzione a una teoria specifica: metrica da una soluzione effettiva, separazione delle scale nel limite EMR, propagazione causale lungo le geodetiche nulle della metrica, classificazione dei generatori, osservabilità delle durate, degenerazione tra gravità modificata e materia in relatività generale.",
          "Verifica esatta del limite di Schwarzschild e formulazione integrale della durata geometrica della fusione e del rapporto delle aree."
        ],
        "referenceTitle": "Lavori di riferimento",
        "references": [
          {
            "title": "Exact Event Horizon of a Black Hole Merger",
            "identifier": "R. Emparan, M. Martínez (2016) · arXiv:1603.00712v3",
            "url": "https://arxiv.org/abs/1603.00712v3",
            "note": "Costruzione di partenza dell'orizzonte e confronto in Schwarzschild."
          },
          {
            "title": "f(R) Theories of Gravity, §II",
            "identifier": "T. P. Sotiriou, V. Faraoni (2010) · arXiv:0805.1726",
            "url": "https://arxiv.org/abs/0805.1726",
            "note": "Azione ed equazioni di campo nel formalismo metrico f(R)."
          },
          {
            "title": "f(R) Theories, §2",
            "identifier": "A. De Felice, S. Tsujikawa (2010) · arXiv:1002.4928",
            "url": "https://arxiv.org/abs/1002.4928",
            "note": "Azione ed equazioni di campo nel formalismo metrico f(R)."
          }
        ],
        "abstract": "Il contenuto geometrico del metodo di Emparan e Martínez viene reso esplicito, e se ne ricava una possibile generalizzazione a metriche statiche, sfericamente simmetriche e asintoticamente piatte senza assumere come postulato la lagrangiana geodetica. Le identità che discendono dalla sola geometria sono distinte dalle ipotesi, non automatiche, necessarie perché la congruenza costruita rappresenti l'orizzonte di una fusione reale in gravità modificata. Si ricavano le quadrature geodetiche, le condizioni per i generatori critici, una formulazione integrale della durata geometrica della fusione e le correzioni perturbative al primo ordine. Come esempio, le equazioni di campo delle teorie f(R) metriche sono ricavate variazionalmente, senza scegliere prematuramente una specifica teoria alternativa.",
        "pdf": "assets/research-emr-horizon-mergers-null-geodesics.pdf",
        "documentTitle": "Note di ricerca",
        "noteLabel": "Nota di novembre",
        "noteTitle": "Null geodesics and the geometry of horizon mergers in the extreme mass-ratio limit: a formalism for modified gravity",
        "workingNote": {
          "noteLabel": "Nota di dicembre",
          "noteTitle": "Extreme-mass-ratio head-on mergers with a Rezzolla-Zhidenko black hole",
          "date": "18 dicembre 2026",
          "contribution": "Ho ottenuto rappresentazioni analitiche delle quadrature geodetiche per una fusione frontale in cui il buco nero più piccolo è descritto dalla metrica di Rezzolla-Zhidenko troncata a ordine finito.",
          "methods": [
            "Riscrittura delle frazioni continue troncate come funzioni razionali della coordinata radiale compatta.",
            "Fattorizzazione dei polinomi dell’integrando di deflessione e identificazione della rappresentazione integrale di Lauricella.",
            "Sviluppo binomiale dell’integrando e integrazione termine a termine mediante frazioni semplici."
          ],
          "results": [
            "Espressione analitica dell’integrale di deflessione in termini della funzione ipergeometrica di Lauricella.",
            "Serie di potenze nel parametro d’impatto, con coefficienti dati da integrali razionali calcolabili per frazioni semplici.",
            "Espressioni in serie per la differenza di tempo rispetto al generatore radiale e per la durata geometrica della fusione. Il punto in cui gli orizzonti si congiungono è determinato da un’equazione implicita."
          ],
          "abstract": "La nota studia l’orizzonte di una fusione frontale nel limite di rapporto di massa estremo, descrivendo il buco nero più piccolo con la parametrizzazione di Rezzolla-Zhidenko. L’integrale di deflessione è espresso in termini della funzione ipergeometrica di Lauricella e come serie di potenze nel parametro d’impatto. I coefficienti della serie sono integrali razionali che si calcolano per frazioni semplici. Gli stessi integrali compaiono nelle serie per la differenza di tempo rispetto al generatore radiale e per la durata geometrica della fusione.",
          "pdf": "assets/research-emr-rezzolla-zhidenko-head-on-mergers.pdf"
        },
        "relatedDocument": {
          "label": "Fondamenti teorici",
          "title": "Gauss-Bonnet Gravity: Mathematical Foundations and Black Hole Solutions",
          "description": "Questa nota ricava le equazioni che governano i buchi neri statici in gravità di Einstein-scalar-Gauss-Bonnet e analizza la regolarità all’orizzonte. Approfondisce così la geometria di partenza usata da Frassino, Lopes e Rocha per studiare la fusione degli orizzonti nel limite di rapporto di massa estremo.",
          "pdf": "assets/research-gauss-bonnet-gravity.pdf"
        }
      },
      {
        "id": "truncated-rezzolla-zhidenko-vacuum",
        "title": "Parametrizzazione di Rezzolla–Zhidenko troncata ed equazioni di Einstein nel vuoto",
        "summary": "Quali metriche della famiglia di Rezzolla–Zhidenko, troncata a un ordine finito, risolvono esattamente le equazioni di Einstein nel vuoto: soltanto Schwarzschild.",
        "date": "16 novembre 2026",
        "status": "Nota di ricerca completata",
        "formatLabel": "Documento",
        "format": "PDF in italiano",
        "context": "La parametrizzazione di Rezzolla e Zhidenko descrive le metriche statiche e sfericamente simmetriche di buchi neri nelle teorie metriche della gravità tramite una coordinata radiale compatta e frazioni continue. La nota determina quali metriche della famiglia, troncata a un ordine finito arbitrario, soddisfano esattamente le equazioni di Einstein nel vuoto con costante cosmologica nulla. Insieme alla nota sulla fusione degli orizzonti nel limite di rapporto di massa estremo, è un lavoro preparatorio per uno studio di famiglie di azioni di gravità modificata le cui soluzioni di buco nero si descrivono con questa parametrizzazione. Lavoro svolto con la supervisione della prof.ssa Noemi Frusciante.",
        "contribution": "Calcolo diretto della connessione, del tensore di Ricci e del tensore di Einstein per funzioni metriche generiche, e condizioni necessarie e sufficienti sui coefficienti RZ, valide a ogni livello di troncamento.",
        "methods": [
          "Metrica in coordinate areali con F = N_i² e H = F/B_i²; coordinata compatta x = 1 − r₀/r.",
          "Simboli di Christoffel e tutte le componenti del tensore di Ricci, comprese quelle fuori diagonale.",
          "Tensore di Einstein in componenti miste e soluzione del sistema del vuoto.",
          "Traduzione delle condizioni nei coefficienti delle frazioni continue a un livello arbitrario."
        ],
        "results": [
          "G_μν = 0 per r > r₀ se e solo se la metrica è Schwarzschild con M = r₀/2, cioè ε = a₀ = b₀ = a₁ = b₁ = 0.",
          "Necessità e sufficienza verificate sostituendo la soluzione in tutte le equazioni.",
          "Ogni livello contiene Schwarzschild, ma non ogni scelta dei coefficienti è una soluzione.",
          "Controesempio: un troncamento regolare che non risolve le equazioni del vuoto."
        ],
        "referenceTitle": "Lavori di riferimento",
        "references": [
          {
            "title": "New Parametrization for Spherically Symmetric Black Holes in Metric Theories of Gravity",
            "identifier": "L. Rezzolla, A. Zhidenko (2014) · arXiv:1407.3086v2",
            "url": "https://arxiv.org/abs/1407.3086v2",
            "note": "Sezione II: forma della metrica, coordinata radiale compatta e parametrizzazione a frazioni continue."
          },
          {
            "title": "Lecture Notes on General Relativity, §7: The Schwarzschild Solution and Black Holes",
            "identifier": "S. M. Carroll (1997)",
            "url": "https://www.preposterousuniverse.com/wp-content/uploads/grnotes-seven.pdf",
            "note": "Teorema di Birkhoff; nella nota il risultato è ricavato direttamente dalle equazioni del vuoto."
          }
        ],
        "abstract": "Si determina quali metriche della famiglia di Rezzolla–Zhidenko, troncata a un livello finito, soddisfano esattamente le equazioni di Einstein nel vuoto, nel caso statico, in quattro dimensioni e con costante cosmologica nulla. La dimostrazione calcola la connessione, il tensore di Ricci, lo scalare di curvatura e il tensore di Einstein, risolve tutte le equazioni del vuoto e traduce il risultato nei coefficienti RZ. Sotto le ipotesi di regolarità e le condizioni al bordo della nota, a ogni livello l'unica geometria ammessa è Schwarzschild, con M = r₀/2.",
        "pdf": "assets/research-truncated-rezzolla-zhidenko-vacuum.pdf"
      },
      {
        "id": "de-sitter-scalar-vacuum-polarization",
        "reference": {
          "title": "Classical constant electric fields and the Schwinger effect in de Sitter",
          "identifier": "arXiv:2508.14973v2",
          "url": "https://arxiv.org/abs/2508.14973v2"
        },
        "title": "Polarizzazione del vuoto nella QED scalare in de Sitter",
        "summary": "Quattro note sulla polarizzazione del vuoto a un loop e sulla risposta lineare a un campo elettrico classico in de Sitter.",
        "date": "10 settembre 2026",
        "status": "Progetto di ricerca in corso",
        "formatLabel": "Documento",
        "format": "PDF in inglese",
        "context": "Il progetto studia come formulare il contributo scalare a un loop alla polarizzazione del vuoto del fotone direttamente nello spaziotempo di de Sitter. Le note ricavano il coefficiente logaritmico universale del controtermine di rinormalizzazione del campo e usano la corrente lineare di Schwinger per fissare una sottrazione finita per un dato profilo elettrico. Il raccordo tra il kernel ritardato e la corrente resta aperto. Lavoro svolto con la supervisione del dott. Lorenzo Ubaldi.",
        "contribution": "Ho sviluppato quattro note collegate sui propagatori liberi, sulla divergenza locale e sul kernel di polarizzazione. In una nota separata ho ricavato il contributo di ordine e² alla corrente scalare regolarizzata con Pauli-Villars, poi usato per fissare la sottrazione finita.",
        "methods": [
          "Modi di Hankel, forma ipergeometrica invariante e formalismo closed-time-path.",
          "Heat kernel, regolarizzazione in tempo proprio e dimensionale.",
          "Bitensori covarianti, prescrizione di parte finita ed espansione a campo debole."
        ],
        "results": [
          "Lo stesso coefficiente ultravioletto locale emerge dalla regolarizzazione in tempo proprio e da quella dimensionale.",
          "Il modello di Proca con M² = -2H² ammette il profilo elettrico classico. La continuazione analitica del correlatore viola la positività.",
          "Nel caso conforme, la condizione sulla corrente e quella sul fattore di forma del paper danno valori diversi per la parte finita."
        ],
        "developmentTitle": "Calcolo aperto",
        "development": "Resta da valutare la convoluzione del kernel ritardato con il profilo elettrico regolato e confrontarla con la corrente di Pauli-Villars, controllando i termini sulla superficie iniziale e il limite dei regolatori. Per isolare un effetto della curvatura serve un confronto a parità di osservabile e condizione di rinormalizzazione.",
        "documentTitle": "Documenti del progetto",
        "documents": [
          {
            "title": "1. Funzione a due punti scalare",
            "description": "Normalizza i modi di Bunch-Davies e costruisce le funzioni a due punti scalari usate nel loop.",
            "pdf": "Nuova%20ricerca/deSitter_scalar_propagator_step1%20%281%29.pdf"
          },
          {
            "title": "2. Kernel del calore e controtermine ultravioletto",
            "description": "Ricava il coefficiente logaritmico universale del controtermine con lo sviluppo del kernel del calore.",
            "pdf": "Nuova%20ricerca/deSitter_heat_kernel_step2%20%281%29.pdf"
          },
          {
            "title": "3. Modi vettoriali e fondo elettrico",
            "description": "Ricava il profilo classico per un campo elettrico fisico costante e verifica la positività del correlatore vettoriale continuato analiticamente.",
            "pdf": "Nuova%20ricerca/deSitter_vector_propagator_step3%20%281%29.pdf"
          },
          {
            "title": "4. Polarizzazione del vuoto e sottrazione finita",
            "description": "Costruisce il kernel del loop scalare e usa la corrente lineare per fissare una sottrazione finita per il fondo scelto.",
            "pdf": "Nuova%20ricerca/deSitter_vacuum_polarization_step4%20%281%29.pdf"
          }
        ],
        "relatedDocument": {
          "label": "Calcolo collegato",
          "title": "Contributo di ordine e² alla corrente scalare di Schwinger",
          "pdf": "assets/research-order-e0-scalar-function-f-phi.pdf"
        }
      },
      {
        id: "order-e0-scalar-function-f-phi",
        title: "Estrazione del contributo di ordine e⁰ alla funzione scalare F_φ",
        summary: "Studio analitico del contributo di ordine e⁰ a F_φ nella corrente scalare regolarizzata di Pauli–Villars.",
        date: "15 agosto 2026",
        status: "Progetto di ricerca",
        formatLabel: "Documento",
        format: "PDF in inglese",
        context: "Indagine sulla corrente di Schwinger nello spaziotempo di de Sitter, oltre e migliorando l'approssimazione di Minkowski usata nel calcolo del controtermine di polarizzazione del vuoto. Questo è l'obiettivo complessivo della ricerca, non un risultato concluso.",
        contribution: "Estrazione e studio analitico del contributo di ordine e⁰ alla funzione F_φ, che entra nella corrente scalare di Schwinger di ordine e².",
        methods: ["Espansione in λ = eE/H² = O(e).", "Dipendenza μ² = μ₀² − λ².", "Identità della funzione digamma e relazione di riflessione."],
        results: ["Cancellazione delle singolarità apparenti 1/λ².", "Riduzione analitica dell'integrale residuo.", "Controlli analitici di consistenza nei limiti rilevanti."],
        reference: {
          title: "Classical constant electric fields and the Schwinger effect in de Sitter",
          identifier: "arXiv:2508.14973v2",
          url: "https://arxiv.org/abs/2508.14973v2"
        },
        abstract: "The Pauli–Villars regularized scalar current in Eq. (3.11) of Ref. [1] already contains an overall factor e². Consequently, its contribution of order e² is obtained from the term of order e⁰ inside the square brackets. In this note I extract the corresponding constant term of the function Fφ(λ, μ) defined in Eq. (3.9), taking into account both λ = eE/H² = O(e) and the implicit dependence μ² = μ₀² − λ². The apparent 1/λ² singularities cancel, and the remaining integral can be reduced analytically by means of the reflection identity for the digamma function.",
        pdf: "assets/research-order-e0-scalar-function-f-phi.pdf"
      },
      {
        id: "kerr-newman-theoretical-foundations",
        documentId: "kerrNewmanTheory",
        title: window.PORTFOLIO_DOCUMENTS.kerrNewmanTheory.title.it,
        summary: "Progetto teorico ed espositivo avanzato di 86 pagine, sviluppato insieme al Kerr–Newman Black Hole Simulator per collegare il formalismo fisico alla sua implementazione numerica.",
        date: "18 agosto 2026",
        status: "Progetto teorico",
        formatLabel: "Documento",
        format: "PDF in inglese",
        contextTitle: "Inquadramento del progetto",
        context: "Trattazione teorico-espositiva sviluppata parallelamente al simulatore Kerr–Newman. Organizza i fondamenti necessari a comprendere il modello senza presentare risultati di ricerca originali.",
        contributionTitle: "Connessione teoria–implementazione",
        contribution: "Esplicita le formule, le convenzioni, le unità e le quantità fisiche effettivamente usate dalla Web Demo, collegando ogni passaggio teorico alle scelte del solver e dell'integrazione numerica.",
        methodsTitle: "Percorso teorico",
        methods: ["Equazioni di Einstein–Maxwell e ruolo di massa, carica e momento angolare.", "Sviluppo attraverso Reissner–Nordström, Kerr e coordinate di Boyer–Lindquist fino a Kerr–Newman.", "Formulazione delle geodetiche e passaggio al sistema numerico integrato."],
        resultsTitle: "Contenuti coperti",
        results: ["Orizzonti ed ergoregione.", "Geodetiche nulle e timelike.", "Convenzioni, unità e quantità fisiche del simulatore.", "Implementazione numerica e integrazione delle traiettorie."],
        referenceTitle: "Progetto correlato",
        reference: {
          title: "Kerr–Newman Black Hole Simulator",
          identifier: "Web Demo e implementazione numerica",
          url: "black-hole-simulator.html"
        },
        documentTitle: "Documento del progetto teorico",
        abstractTitle: "Abstract del progetto",
        abstract: "«Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric» è un documento teorico-espositivo di 86 pagine in inglese che sviluppa la geometria di Kerr–Newman dai suoi casi limite e ne documenta il collegamento operativo con il simulatore."
      }
    ],
    noteSubjects: [
      {
        id: "electromagnetism",
        title: "Elettromagnetismo",
        url: "notes/electromagnetism/",
        description: "Note su campi elettrici e magnetici, potenziali ed equazioni dell'elettromagnetismo."
      },
      {
        id: "analytical-mechanics",
        title: "Meccanica Analitica",
        url: "notes/analytical-mechanics/",
        description: "Note su principi variazionali, formulazione lagrangiana e dinamica dei sistemi meccanici."
      },
      {
        id: "general-relativity",
        title: "Relatività",
        url: "notes/general-relativity/",
        description: "Note su relatività, geometria dello spaziotempo e gravità."
      },
      {
        id: "cosmology",
        title: "Cosmologia",
        url: "notes/cosmology/",
        description: "Note su modelli cosmologici, espansione dell'universo e osservabili principali."
      },
      {
        id: "mathematical-methods",
        title: "Metodi Matematici per la Fisica",
        url: "notes/mathematical-methods/",
        description: "Note su metodi matematici, strumenti analitici e applicazioni alla fisica."
      },
      {
        id: "computational-physics",
        title: "Fisica Computazionale",
        url: "notes/computational-physics/",
        description: "Note su metodi numerici, simulazioni, analisi dati e workflow computazionali in Python."
      }
    ],
    noteItems: [
      {
        id: "electromagnetism-notes",
        subjectId: "electromagnetism",
        title: "Appunti di elettromagnetismo",
        subject: "Elettromagnetismo",
        date: "14 agosto 2026",
        status: "PDF disponibile",
        description: "Note di elettromagnetismo disponibili in formato PDF.",
        url: "notes/electromagnetism/electromagnetism.html",
        pdf: "notes/electromagnetism/pdf/electromagnetism.pdf",
        pdfAvailable: true,
        readme: "Appunti dedicati all'elettromagnetismo, disponibili come documento PDF.",
        abstract: "Raccogliere in un unico documento le note di elettromagnetismo.",
        topics: ["Elettromagnetismo"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      },
      {
        id: "maxwell-electromagnetic-field-tensor",
        subjectId: "electromagnetism",
        title: "From Maxwell to the Electromagnetic Field Tensor",
        subtitle: "A Logical Construction of the Covariant Structure of Classical Electromagnetism",
        subject: "Elettromagnetismo",
        date: "17 agosto 2026",
        status: "PDF disponibile",
        description: "Trattazione della formulazione relativistica e covariante dell'elettromagnetismo classico, dalle equazioni di Maxwell al tensore elettromagnetico.",
        url: "notes/electromagnetism/maxwell-field-tensor.html",
        pdf: "notes/electromagnetism/pdf/from-maxwell-to-the-electromagnetic-field-tensor.pdf",
        pdfAvailable: true,
        readme: "A Logical Construction of the Covariant Structure of Classical Electromagnetism: una costruzione logica della formulazione covariante dell'elettromagnetismo classico.",
        abstract: "Sviluppare il quadrivettore corrente, la forza di Lorentz relativistica e il tensore elettromagnetico fino alla forma covariante delle equazioni di Maxwell.",
        topics: ["Quadrivettore corrente", "Forza di Lorentz relativistica", "Tensore elettromagnetico", "Antisimmetria di F_{μν}", "Relazione relativistica tra campi elettrici e magnetici", "Equazioni di Maxwell covarianti", "Forme differenziali e quadripotenziale", "Conservazione della carica", "Libertà di gauge"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      },
      {
        id: "lagrangian-mechanics",
        subjectId: "analytical-mechanics",
        title: "Appunti di meccanica analitica",
        subject: "Meccanica Analitica",
        date: "14 agosto 2026",
        status: "PDF disponibile",
        description: "Note di meccanica analitica disponibili in formato PDF.",
        url: "notes/analytical-mechanics/lagrangian-mechanics.html",
        pdf: "notes/analytical-mechanics/pdf/analytical-mechanics.pdf",
        pdfAvailable: true,
        readme: "Appunti dedicati alla meccanica analitica, disponibili come documento PDF.",
        abstract: "Raccogliere in un unico documento le note di meccanica analitica.",
        topics: ["Meccanica analitica"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      },
      {
        id: "spacetime-geometry",
        subjectId: "general-relativity",
        title: "Appunti di relatività",
        subject: "Relatività",
        date: "14 agosto 2026",
        status: "PDF disponibile",
        description: "Note di relatività disponibili in formato PDF.",
        url: "notes/general-relativity/spacetime-geometry.html",
        pdf: "notes/general-relativity/pdf/relativity.pdf",
        pdfAvailable: true,
        readme: "Appunti dedicati alla relatività, disponibili come documento PDF.",
        abstract: "Raccogliere in un unico documento le note di relatività.",
        topics: ["Relatività"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      },
      {
        id: "kerr-newman-theory-relativity",
        subjectId: "general-relativity",
        documentId: "kerrNewmanTheory",
        title: window.PORTFOLIO_DOCUMENTS.kerrNewmanTheory.title.it,
        subject: "Relatività",
        date: "18 agosto 2026",
        status: "PDF disponibile — in inglese",
        description: "Il documento completo «Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric» accompagna il Kerr–Newman Black Hole Simulator.",
        abstract: "Trattazione teorico-espositiva di 86 pagine che sviluppa il percorso da Einstein–Maxwell e Reissner–Nordström attraverso Kerr e le coordinate di Boyer–Lindquist fino a Kerr–Newman, collegando la teoria all'implementazione numerica.",
        topics: ["Einstein–Maxwell", "Reissner–Nordström", "Kerr", "Kerr–Newman", "Coordinate di Boyer–Lindquist", "Orizzonti ed ergoregione", "Geodetiche", "Implementazione numerica"],
        pdfAvailable: true,
        documentStatus: "PDF in inglese disponibile per apertura e download."
      },
      {
        id: "expanding-universe",
        subjectId: "cosmology",
        title: "Appunti di cosmologia",
        subject: "Cosmologia",
        date: "14 agosto 2026",
        status: "PDF disponibile",
        description: "Note di cosmologia disponibili in formato PDF.",
        url: "notes/cosmology/expanding-universe.html",
        pdf: "notes/cosmology/pdf/cosmology.pdf",
        pdfAvailable: true,
        readme: "Appunti dedicati alla cosmologia, disponibili come documento PDF.",
        abstract: "Raccogliere in un unico documento le note di cosmologia.",
        topics: ["Cosmologia"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      },
      {
        id: "differential-geometry",
        subjectId: "mathematical-methods",
        title: "Appunti di metodi matematici per la fisica",
        subject: "Metodi Matematici per la Fisica",
        date: "14 agosto 2026",
        status: "PDF disponibile",
        description: "Note di metodi matematici per la fisica disponibili in formato PDF.",
        url: "notes/mathematical-methods/differential-geometry.html",
        pdf: "notes/mathematical-methods/pdf/mathematical-methods-for-physics.pdf",
        pdfAvailable: true,
        readme: "Appunti dedicati ai metodi matematici per la fisica, disponibili come documento PDF.",
        abstract: "Raccogliere in un unico documento le note di metodi matematici per la fisica.",
        topics: ["Metodi matematici per la fisica"],
        prerequisites: "Indicati nel PDF.",
        references: "Incluse nel PDF, se presenti.",
        documentStatus: "PDF disponibile per il download."
      }
    ]
  },
  en: {
    meta: {
      homeTitle: "Andrea Giannuzzi | Theoretical Physics",
      homeDescription: "Andrea Giannuzzi's research and projects in theoretical physics, general relativity, and scientific computing, with notes and a black hole simulator.",
      projectsTitle: "Projects | Andrea Giannuzzi",
      projectsDescription: "GitHub projects in physics, scientific computing, and data analysis.",
      notesTitle: "Notes | Andrea Giannuzzi",
      notesDescription: "Scientific notes on physics, mathematics, and computational methods.",
      researchTitle: "Research | Andrea Giannuzzi",
      researchDescription: "Research work by Andrea Giannuzzi in theoretical physics.",
      blackHoleSimulatorTitle: "Kerr–Newman Black Hole Simulator | Andrea Giannuzzi",
      blackHoleSimulatorDescription: "Interactive relativistic simulator of equatorial geodesics in Kerr–Newman geometry.",
      blogTitle: "Notes | Andrea Giannuzzi",
      blogDescription: "Redirect to Andrea Giannuzzi's new Notes section.",
      cvTitle: "CV | Andrea Giannuzzi",
      cvDescription: "Concise academic CV of Andrea Giannuzzi.",
      contactTitle: "Contact | Andrea Giannuzzi",
      contactDescription: "Email and GitHub contact information for Andrea Giannuzzi.",
      fourierTitle: "Fourier Series | Andrea Giannuzzi",
      fourierDescription: "Example article on Fourier series with formulas and code."
    },
    common: {
      brand: "Andrea Giannuzzi",
      skip: "Skip to content",
      menuLabel: "Open or close menu",
      github: "GitHub",
      footer: "Built with plain HTML, CSS, and JavaScript, also with the help of AI. Hosted with GitHub Pages.",
      profilePlaceholder: "Profile photo",
      focusLabel: "Focus",
      locationLabel: "Based in"
    },
    academic: {
      institutionLabel: "University",
      degreeLabel: "Degree",
      averageLabel: "Current weighted average",
      fullMarksLabel: "Graded exams completed with 30/30",
      honoursLabel: "With honours",
      creditsLabel: "Earned credits",
      graduationLabel: "Expected graduation"
    },
    sharedDocuments: {
      openPdf: "Open PDF",
      downloadPdf: "Download PDF",
      pending: "PDF — Work in progress"
    },
    nav: { home: "Home", projects: "Projects", blackHoleSimulator: "Black Hole Simulator", research: "Research", notes: "Notes", cv: "CV", contact: "Contact" },
    home: {
      eyebrow: "Academic portfolio",
      name: "Andrea Giannuzzi",
      subtitle: "BSc Physics Student — University of Naples Federico II",
      interests: "Theoretical Physics · General Relativity · Quantum Field Theory · Mathematical Physics · Cosmology",
      bio: "BSc Physics student with a strong theoretical and mathematical focus, combining analytical study with computational modelling. Current interests include black-hole physics, quantum field theory in curved spacetime, cosmology, and mathematical methods for physics.",
      researchAction: "Research",
      simulatorAction: "Kerr–Newman Simulator",
      cvAction: "Academic CV",
      githubSecondary: "GitHub profile",
      focus: "Theoretical and mathematical physics",
      snapshotTitle: "Academic Snapshot",
      featuredResearchTitle: "Featured Research",
      featuredProjectTitle: "Featured Project",
      selectedWorkTitle: "Selected Work",
      selectedWorkIntro: "A selection of current research and computational physics work.",
      researchProblemLabel: "Scientific problem",
      contributionLabel: "Current contribution",
      viewResearch: "View Research",
      launchDemo: "Launch the Simulator",
      pipeline: "metric → inverse metric → analytic derivatives → Christoffel symbols → geodesic integration"
    },
    academicOverview: {
      universityLabel: "University",
      degreeLabel: "Degree program",
      yearLabel: "Current year",
      yearNames: ["", "First year", "Second year", "Third year"],
      graduationLabel: "Expected graduation"
    },
    projects: {
      eyebrow: "Projects",
      title: "Projects",
      intro: "A selected portfolio of theoretical physics, scientific computing, data analysis, and software development with AI tools.",
      featuredTitle: "Featured Projects",
      featuredIntro: "The most substantial and representative work in scientific research and software development.",
      earlierTitle: "Earlier / Learning Projects",
      earlierIntro: "Introductory projects documenting the development of analytical and computational methods.",
      openProject: "Open project",
      typeLabel: "Type",
      statusLabel: "Status",
      technologiesLabel: "Technologies",
      overviewTitle: "Overview",
      methodTitle: "Model and method",
      resultsTitle: "Features and results",
      requirementsTitle: "Requirements",
      repositoryTitle: "GitHub repository",
      repositoryText: "The source code and full documentation are available in the project's repository.",
      repositoryLink: "Open repository",
      repositoryCardLink: "GitHub repository",
      repositoryUnavailable: "Repository not available yet",
      liveTitle: "Web app",
      liveText: "Access the public MIRA web app.",
      liveLink: "Launch MIRA",
      backToProjects: "Back to Projects",
      unavailableProject: "Project not available."
    },
    notes: {
      eyebrow: "Notes",
      title: "Notes",
      intro: "An organized library of scientific notes grouped by subject, with dedicated pages and downloads for available PDFs.",
      subjectsTitle: "Subjects",
      notesTitle: "Available notes",
      noteCountLabel: "notes",
      noteCountSingular: "note",
      subjectOpen: "Open subject",
      subjectBack: "Back to subjects",
      emptySubject: "No notes have been added for this subject yet.",
      openNote: "Open note",
      categoryLabel: "Category",
      dateLabel: "Date",
      statusLabel: "Status",
      readmeTitle: "README",
      abstractTitle: "Note objective",
      downloadTitle: "Download PDF",
      downloadPdf: "Download PDF",
      pdfComingSoon: "PDF coming soon",
      backToNotes: "Back to Notes",
      topicsLabel: "Topics",
      prerequisitesLabel: "Prerequisites",
      referencesLabel: "References",
      documentStatusLabel: "Document status"
    },
    research: {
      eyebrow: "Research",
      title: "Research",
      intro: "Ongoing research work, theoretical projects, and analytical notes, presented without conflating them with publications.",
      dateLabel: "Date",
      statusLabel: "Status",
      contextTitle: "Context / Research problem",
      contributionTitle: "Current contribution",
      methodsTitle: "Methods",
      resultsTitle: "Results / checks",
      referenceTitle: "Reference work",
      noteTitle: "Research note",
      abstractTitle: "Research-note abstract",
      readNote: "Read research note",
      downloadPdf: "Download PDF"
    },
    blackHoleSimulator: {
      eyebrow: "Black Hole Simulator",
      title: "Kerr–Newman Black Hole Simulator",
      subtitle: "An interactive relativistic simulator for black-hole geometries, geodesics, photon trajectories, and strong-field phenomena.",
      launchDemo: "Go to the 2D simulator",
      threeD: {
        "open": "Open 3D simulator",
        "title": "Black Hole 3D Simulator",
        "subtitle": "3D geodesics · Kerr–Newman",
        "back": "Back to 2D",
        "parameters": "Parameters",
        "start": "Run simulation",
        "pause": "Pause",
        "resume": "Resume",
        "restart": "Restart",
        "resetCamera": "Reset camera",
        "diskToggle": "Accretion disk",
        "ergosphereToggle": "Ergosphere",
        "photonSphereToggle": "Photon sphere",
        "iscoToggle": "ISCO",
        "focusMode": "Focus mode",
        "exitFocusMode": "Show interface",
        "cameraHelp": "Drag to orbit · Scroll to zoom · Right-drag to pan. With the scene focused: arrows to orbit, Shift + arrows to pan, +/− to zoom.",
        "illustration": "Illustrative coordinates in units of M, not proper distances. The disk (can be toggled off) is anchored to the real ISCO with Keplerian rotation, redshift and Doppler beaming derived from the metric; the ergosphere shown is the true g_tt = 0 surface, not a sphere; the stars lie at infinity, fixed directions on the sky with no parallax, and each shows its primary image and its secondary image, across the black hole, from a lensing table precomputed from the solver -- all of it remains an approximation (no per-pixel ray tracing; higher-order images, hugging the shadow, are not drawn). 3D trajectories animate in affine parameter λ, not observer time.",
        "ready": "Choose parameters and press Run simulation.",
        "imported": "Imported the last completed 2D simulation.",
        "importedFields": "Imported the current 2D parameters. Press Run simulation.",
        "changed": "Parameters changed: press Run simulation to apply them. The visible trajectory retains its previous parameters.",
        "storageError": "Simulation transfer unavailable: session data cannot be read or storage is blocked.",
        "openManual": "Open 3D with manual configuration",
        "webglError": "3D rendering unavailable. You can continue in the 2D simulator.",
        "invalidConfiguration": "Enter finite numeric parameters and valid initial conditions.",
        "computing": "Calculating trajectory…",
        "running": "Trajectory ready.",
        "scene": "Interactive 3D black hole scene",
        "blackHole": "Black hole",
        "diagnostics": "Numerical checks",
        "noRun": "No trajectory calculated.",
        "motionReduced": "Reduced motion: animation paused. Press Resume to start.",
        "end": "Animation finished.",
        "playback": "Playback: 4 units of λ per second. The disk and the gas falling below the ISCO run instead on the time t of a distant observer, 60 M per second.",
        "launchConditions": "Position and launch",
        "latitude": "Initial latitude (°)",
        "azimuth": "Launch azimuth (°)",
        "elevation": "Local launch elevation (°)",
        "localSpeed": "Local speed v/c",
        "localHelp": "Speed and direction are measured by a local ZAMO observer, dragged by spacetime rotation. Initial position azimuth is fixed to zero by axial symmetry.",
        "angleHelp": "Latitude 0°: equator. Azimuth 0°: outward; 90°: positive azimuthal direction; 180°: inward. Positive elevation: north of the local radial-azimuthal plane. The polar axis is excluded because of the coordinate limitation.",
        "speedHelp": "Massive particles: 0 ≤ v/c < 1. Photons: v/c = 1. Custom launches use local energy normalized to 1; presets and imports retain their original normalization. This is not a physical frequency.",
        "derivedHelp": "Initial quantities calculated from the current fields; “Black hole” and “Numerical checks”, further down, refer instead to the last simulation run.",
        "iscoRadius": "Disk ISCO (prograde)",
        "radiativeEfficiency": "Radiative efficiency of the disk",
        "radiativeEfficiencyHelp": "The fraction of its rest energy (mc²) that the disk gas radiates before falling into the black hole: 1 − E_ISCO.",
        "carter": "Carter constant 𝒬 / M² (distinct from electric charge)",
        "carterChange": "Carter change |Δ𝒬| / max(1, |𝒬₀|)",
        "carterEquatorial": "not meaningful: for equatorial motion 𝒬 is always zero"
      },
      onThisPage: "On this page",
      sectionPhysics: "Physics",
      physicsTitle: "Physics model",
      physicsIntro: "The model uses the Kerr–Newman geometry, which describes the stationary and axisymmetric Einstein–Maxwell solution with mass \\(M\\), electric charge \\(Q\\), and angular momentum \\(J\\). In geometrized units, the spin parameter is \\(a=J/M\\).",
      limitingCasesTitle: "Limiting families",
      equatorialMotionTitle: "Equatorial motion and numerical state",
      stateDefinitionText: "The simulator represents each geodesic through the numerical state vector \\(Y(\\lambda)\\), which collects position and tangent vector at the same value of the evolution parameter.",
      stateCoordinatesText: "The first four components \\((t,r,\\theta,\\phi)\\) specify position in Boyer–Lindquist spacetime coordinates.",
      stateTangentText: "The final four \\((v^t,v^r,v^\\theta,v^\\phi)\\) are the components of the tangent vector. For massive particles one may choose \\(\\lambda=\\tau\\), giving the four-velocity \\(v^\\mu=u^\\mu\\); for photons \\(\\lambda\\) is an affine parameter and \\(v^\\mu\\) is a null tangent vector.",
      geodesicsText: "The component \\(v^\\theta\\) measures polar motion. The initial conditions mean that the trajectory starts in the equatorial plane with no initial polar motion.",
      fullStateText: "The simulator continues to integrate \\(\\theta\\) rather than clamping it artificially: numerical preservation of \\(\\theta\\simeq\\pi/2\\) is used as a consistency check.",
      methodTitle: "Numerical Method",
      methodIntro: "The web simulator derives the geodesics directly from the complete metric, in the six stages of the diagram.",
      methodPipelineLabel: "Numerical-method pipeline",
      pipelineGeodesic: "Geodesic system",
      methodGeometryTitle: "Metric, inverse, and analytic derivatives",
      methodGeometryText: "The complete Boyer–Lindquist Kerr–Newman metric is evaluated after converting the inputs to dimensionless geometrized variables. The required derivatives of \\(g_{\\mu\\nu}\\) are implemented analytically rather than through finite differences.",
      inverseMetricMeaning: "The quantity \\(g^{\\mu\\nu}\\) is not a different physical metric: it is the inverse matrix of \\(g_{\\mu\\nu}\\) and is used to raise tensor indices.",
      christoffelRoleTitle: "Christoffel symbols",
      christoffelRoleText: "The inverse metric raises the first index and allows the connection coefficients required by the geodesic equation to be constructed from metric derivatives.",
      covariantConstantsText: "The conserved quantities are naturally covariant: \\(p_t=-E\\), \\(p_\\phi=L_z\\), and \\(p_\\mu=g_{\\mu\\nu}v^\\nu\\). The inverse therefore gives \\(v^\\mu=g^{\\mu\\nu}p_\\nu\\).",
      methodEvolutionTitle: "Geodesic system and RK4",
      methodEvolutionText: "With \\(v^\\mu\\) among the unknowns, the second-order geodesic equation becomes a first-order system for the eight components of \\(Y\\). The web simulator integrates it with classical fixed-step fourth-order Runge–Kutta, not with a high-precision production integrator.",
      methodConvergenceTitle: "RK4 step, order of convergence and error estimate",
      methodConvergenceText: "Each step evaluates the right-hand side \\(F(Y)\\) of the geodesic system four times. The error made in a single step is \\(O(h^5)\\) and the error accumulated over the interval is \\(O(h^4)\\): halving \\(h\\) reduces the error by about 16 times. The simulator checks this on the computed trajectory by repeating it with steps \\(2h\\) and \\(4h\\): it compares the positions at the same values of \\(\\lambda\\) and derives the observed order \\(p\\) and Richardson's estimate of the error left at step \\(h\\).",
      methodConvergenceLimits: "Two cases need a separate reading. On exact circular orbits the right-hand side stays constant along the orbit and RK4 integrates it with no truncation error: the differences between the steps are pure round-off, and the page shows their upper bound. Circular photon orbits, however, are unstable: the round-off departure from the circular state grows exponentially along the orbit, and there the estimate can turn out unreliable. Stops at a margin from the horizon fall at different values of \\(\\lambda\\) for different steps, so the comparison ends before the earliest stop.",
      methodInitialTitle: "Initial conditions from \\(E\\) and \\(L_z\\)",
      methodInitialText: "After obtaining \\(v^t\\) and \\(v^\\phi\\), the radial component follows from normalization; Ingoing/Outgoing selects the sign of \\(v^r\\).",
      openCalculationDetails: "See the web simulator calculation details",
      validationTitle: "Scientific Validation",
      validationIntro: "These checks use the same functions that compute the trajectory and the values shown on this page: they compare the results with known values or check that the conserved quantities stay constant. They run once when the page opens and do not depend on the chosen parameters.",
      validationRunning: "Running validation…",
      validation: {
        overall: "checks within the stated tolerance.",
        unavailable: "Validation could not be completed.",
        analyticalTitle: "Formulas: horizons, photon orbits, and ISCO",
        geodesicTitle: "RK4-integrated geodesics",
        geodesicNotes: {
          radialInfall: "Fall from rest at infinity (E = 1, L_z = 0): r(τ) and t(τ) are known in closed form, so the test measures the RK4 truncation error. The observed order compares steps 2h and h; the plot adds 4h and 8h.",
          kerrNewmanInclined: "Orbit of a massive particle outside the equatorial plane, from r = 12M and latitude 23°. The exact solution requires elliptic integrals and is not used here: the test checks that E, L_z, the Carter constant 𝒬 and the normalization stay constant."
        },
        shadowTitle: "Shadow seen by a distant observer",
        shadowNote: "Edges of the α(β) contour drawn in the shadow panel, for an observer in the equatorial plane (θₒ = π/2, where α = −ξ), against closed forms: the Schwarzschild shadow radius, 3√3 M; for Reissner–Nordström with q² = 5/8 the photon orbit lies at 2.5 M and the radius is rₚ/√f(rₚ); for Kerr both edges come from Bardeen's equatorial circular photon orbits.",
        checkColumn: "Check / quantity",
        referenceColumn: "Reference value",
        computedColumn: "Computed value",
        errorColumn: "Error",
        toleranceColumn: "Tolerance",
        pass: "Pass",
        fail: "Fail",
        completedInterval: "interval completed",
        incompleteInterval: "interval not completed",
        benchmarks: {
          kerrNewmanOuterHorizon: "Kerr–Newman outer horizon, a = 0.6, q = 0.48",
          kerrNewmanInnerHorizon: "Kerr–Newman inner horizon, a = 0.6, q = 0.48",
          reissnerNordstromPhotonSphereRadius25: "Reissner–Nordström photon sphere radius, q² = 5/8",
          kerrPhotonSpherePrograde: "Kerr prograde photon sphere, a* = 0.7: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrPhotonSphereRetrograde: "Kerr retrograde photon sphere, a* = 0.7: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanPhotonSpherePrograde: "Kerr–Newman prograde photon orbit, a = 0.6, q = 0.48: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanPhotonSphereRetrograde: "Kerr–Newman retrograde photon orbit, a = 0.6, q = 0.48: g_tt + 2Ω g_tφ + Ω² g_φφ",
          kerrNewmanStaticLimit: "Ergosphere: g_tt = 0 on the static limit, Kerr–Newman a = 0.6, q = 0.48, θ = 60°",
          kerrIscoEnergyPrograde: "Prograde Kerr ISCO, a* = 0.7: E = √(1 − 2M/3r)",
          kerrIscoEnergyRetrograde: "Retrograde Kerr ISCO, a* = 0.7: E = √(1 − 2M/3r)",
          reissnerNordstromIsco: "Reissner–Nordström ISCO, q = 0.6: dE/dr of the circular orbits",
          kerrNewmanIscoPrograde: "Kerr–Newman prograde ISCO, a = 0.6, q = 0.48: dE/dr of the circular orbits",
          kerrNewmanIscoRetrograde: "Kerr–Newman retrograde ISCO, a = 0.6, q = 0.48: dE/dr of the circular orbits",
          schwarzschildShadowRadius: "Schwarzschild shadow radius",
          reissnerNordstromShadowRadius: "Reissner–Nordström shadow radius, q² = 5/8",
          kerrShadowProgradeEdge: "Kerr shadow edge, a* = 0.9, co-rotating side (α < 0)",
          kerrShadowRetrogradeEdge: "Kerr shadow edge, a* = 0.9, counter-rotating side (α > 0)",
          radialInfall: "Free radial fall — Schwarzschild from r = 10M",
          kerrNewmanInclined: "Inclined orbit of a massive particle — Kerr–Newman a = 0.7, q = 0.2"
        },
        measurements: {
          normalization: "Maximum normalization error",
          relativeEnergy: "Maximum relative ΔE",
          relativeAngularMomentum: "Maximum relative ΔL_z",
          analyticalRadius: "Maximum relative error of r against the closed form r(τ)",
          analyticalCoordinateTime: "Maximum relative error of t against the closed form t(τ)",
          convergenceOrder: "Observed order p = log₂[e(2h)/e(h)]",
          carterConstant: "Maximum Carter Δ𝒬, scaled by max(1, |𝒬₀|)",
          computationError: "Computation stopped by an error"
        }
      },
      codeComparison: {
        title: "Comparison with Public Codes",
        intro: "The web simulator is set beside established public codes for Kerr geodesics and relativistic ray tracing. The first table compares scope and method; the second sets the accuracy and performance numbers published by each code's authors beside those measured on this page. No comparative measurement on the same problems has been made.",
        sourcesNote: "Data taken from the original repositories and papers, consulted on 18 October 2026.",
        tableLabel: "Code comparison",
        columns: {
          code: "Code",
          integration: "Integration and step",
          coordinates: "Coordinates",
          shadow: "Shadow and images",
          kerrNewman: "Kerr–Newman"
        },
        rows: {
          thisCode: {
            name: "This simulator",
            meta: "JavaScript in the browser · MIT",
            integration: "Classical fixed-step RK4; Christoffel symbols from analytic metric derivatives",
            coordinates: "Boyer–Lindquist",
            shadow: "Shadow contour α(β) from spherical photon orbits, drawn on the page for a distant observer; 1D equatorial lensing table (photon captured or escaped)",
            kerrNewman: "Metric yes; neutral particles"
          },
          einsteinpy: {
            meta: "Python · MIT",
            integration: "Symplectic FANTASY (order 2–8) with fixed step; tolerances only raise warnings",
            coordinates: "Boyer–Lindquist",
            shadow: "Shadow for Schwarzschild only",
            kerrNewman: "Metric yes; Lorentz force in the KerrNewman class, not in the Geodesic module"
          },
          gyoto: {
            meta: "C++, Python and Yorick interfaces · GPL-3.0+",
            integration: "Adaptive-step Runge–Kutta–Fehlberg 7(8) (default, Boost.odeint)",
            coordinates: "Boyer–Lindquist, Kerr–Schild",
            shadow: "Images and spectra from the screen plane (α, β)",
            kerrNewman: "Not in the main repository; has Reissner–Nordström"
          },
          geokerr: {
            meta: "FORTRAN 77 · no licence stated",
            integration: "Semi-analytic: Carlson elliptic integrals, no step-by-step integration",
            coordinates: "Boyer–Lindquist",
            shadow: "Geodesics from the screen plane (α, β) or from the constants of motion; shadow illustrated in the paper",
            kerrNewman: "No: Kerr only"
          },
          gray2: {
            meta: "C and OpenCL, on GPUs and CPUs · GPL-3.0",
            integration: "Classical RK4 (default); convergence tests at fixed step",
            coordinates: "Cartesian Kerr–Schild",
            shadow: "Geodesic integrator; no shadow computation found in the sources consulted",
            kerrNewman: "No: Kerr only"
          },
          raptor: {
            meta: "C with OpenMP · GPL-3.0",
            integration: "RK4, RK2 or Verlet; step adapted to position and velocity",
            coordinates: "Boyer–Lindquist and Kerr–Schild, including modified forms",
            shadow: "Radiative-transfer images from a camera grid (α, β)",
            kerrNewman: "No: uncharged Kerr"
          }
        },
        metricsTitle: "Published and measured numbers",
        metricsIntro: "For the other codes the table gives the values published by their authors, copied as written and with the exact place in the source; for this simulator the values are measured on this page. Test problems, steps, tolerances and hardware differ: the numbers say what each method achieves under the stated conditions, they do not make a ranking.",
        metricsColumns: {
          code: "Code",
          quantity: "Quantity",
          value: "Value",
          conditions: "Conditions",
          source: "Source"
        },
        measuring: "measuring…",
        measuredHere: "measured on this page (validation)",
        measuredOnDevice: "measured on your device",
        metrics: {
          ownOrder: {
            quantity: "Observed order of convergence",
            conditions: "Schwarzschild radial infall, steps 0.02 and 0.01, against the closed-form solution"
          },
          ownAnalyticError: {
            quantity: "Maximum relative error in r(τ)",
            conditions: "Schwarzschild radial infall from r = 10M, step 0.01, 1200 steps"
          },
          ownEnergyDrift: {
            quantity: "Maximum relative change of the energy E",
            conditions: "Massive particle on an inclined Kerr–Newman orbit (a = 0.7, Q = 0.2), step 0.01, 2000 steps"
          },
          ownCarterDrift: {
            quantity: "Maximum change of the Carter constant, scaled by max(1, |𝒬₀|)",
            conditions: "Same inclined Kerr–Newman orbit, step 0.01, 2000 steps"
          },
          ownStepTime: {
            quantity: "Time per RK4 step of one ray",
            conditions: "Kerr–Newman photon, 2000 steps of 0.01 after a warm-up run; each step includes the invariant checks; JavaScript in the browser, depends on device and browser"
          },
          fantasyCircular: {
            quantity: "Conservation of the constants of motion on circular orbits",
            value: "to machine accuracy",
            conditions: "FANTASY integrator used by EinsteinPy; Schwarzschild ISCO and a circular orbit in Kerr with a = 0.5; no numerical value given"
          },
          fantasyOrder: {
            quantity: "Order of convergence of the Carter-constant error",
            conditions: "Second- and fourth-order FANTASY schemes on a generic orbit in Kerr with a = 0.5; slopes compared with Δt² and Δt⁴ lines"
          },
          gyotoInvariants: {
            quantity: "Conservation of the constants K₁ and K₂ (Walker–Penrose)",
            conditions: "GYOTO 2.0, specific null geodesics in Kerr, default integration parameters; the source does not say whether the error is relative or absolute"
          },
          gyotoImageTime: {
            quantity: "Computing time of one image",
            conditions: "1000 × 1000 pixels, observer at r = 100 M, one core of a 2.4 GHz Intel Core 2 Duo; 2011 version"
          },
          geokerrDigits: {
            quantity: "Significant digits agreeing between the two inversions (I_μ = I_u)",
            conditions: "Internal check of the semi-analytic solution \"in all cases\"; no step-by-step integration"
          },
          geokerrSpeedup: {
            quantity: "Speed-up over numerical integration",
            conditions: "Against the authors' Bulirsch–Stoer integrator; depends mostly on the application; hardware not stated"
          },
          gray2Order: {
            quantity: "Observed order of convergence",
            conditions: "Error in the normalization u² for six unstable spherical photon orbits in Kerr with analytic solutions, Δλ from 1/4 to 1/1024; order read from the slopes"
          },
          gray2StepCpu: {
            quantity: "Time per RK4 step of one ray",
            conditions: "Double precision, Kerr–Schild coordinates, Intel i7-3720QM mobile CPU (4 cores); rays from r = 1024M toward a = 0.999M"
          },
          gray2StepGpu: {
            quantity: "Time per RK4 step of one ray",
            conditions: "Same double-precision test on an NVIDIA Titan Black GPU"
          },
          raptorOrder: {
            quantity: "Order of convergence of the errors in E, L and Q",
            conditions: "Geodesic in Kerr with a = 0.998 and inclination 90°; L1 norms at the final time compared with slope −2 and −4 lines"
          },
          raptorCpu: {
            quantity: "Geodesics integrated per second",
            conditions: "Radiative transfer through a GRMHD snapshot (not geodesics alone), 512 × 512 pixels, RK2, step 0.03, single precision; 10 cores of an Intel i7-6950X at 3.0 GHz"
          },
          raptorGpu: {
            quantity: "Geodesics integrated per second",
            conditions: "Same test on a GeForce GTX 1080 GPU"
          },
          raptorCrossCode: {
            quantity: "Relative total-flux discrepancy among codes (EHT cross-code verification)",
            conditions: "Five standardized image tests; seven codes: BHOSS, GRTRANS, IPOLE, ODYSSEY, RAIKOU, RAPTOR and VRT2"
          }
        },
        differencesTitle: "Main differences",
        differences: {
          scopeTitle: "Scope",
          scopeText: "GYOTO and RAPTOR produce images for research; GRay2 is a geodesic integrator for GPUs and CPUs; geokerr and EinsteinPy provide geodesics as a library. This simulator is educational: it makes the metric, its inverse, its derivatives and the Christoffel symbols inspectable in the browser, and it includes no radiative transfer.",
          methodTitle: "Integration method",
          methodText: "Here classical fixed-step RK4 advances the first-order system for \\((x^\\mu,v^\\mu)\\), with no local error estimate; GRay2 also uses classical RK4 by default, but in Cartesian Kerr–Schild coordinates. geokerr avoids step-by-step integration through elliptic integrals; GYOTO uses an adaptive Runge–Kutta–Fehlberg scheme by default; RAPTOR adapts the step to position and velocity; EinsteinPy uses a symplectic Hamiltonian integrator.",
          kerrNewmanTitle: "Black-hole charge",
          kerrNewmanText: "Among the codes compared, only this simulator and EinsteinPy accept the charge \\(Q\\) together with spin, i.e. the Kerr–Newman metric; in its main repository GYOTO offers charge only without spin (Reissner–Nordström), while geokerr, GRay2 and RAPTOR are described for Kerr. This simulator integrates neutral particles; EinsteinPy's KerrNewman class also includes the Lorentz force on a charged particle, which its Geodesic module does not use.",
          coordinatesTitle: "Coordinates and horizon",
          coordinatesText: "This simulator uses Boyer–Lindquist coordinates only, which are singular at the horizon, and stops at a margin from the outer horizon. GYOTO, GRay2 and RAPTOR offer Kerr–Schild coordinates, which are regular across the horizon.",
          shadowTitle: "Shadow and lensing",
          shadowText: "geokerr, GYOTO and RAPTOR start from the image plane \\((\\alpha,\\beta)\\). Here the shadow contour \\(\\alpha(\\beta)\\) seen by a distant observer is computed from the Kerr–Newman spherical photon orbits and drawn below the geodesic visualization, for the chosen inclination, without tracing rays; the 3D lensing table is one-dimensional and equatorial: one deflection per angle, with no inclination dependence; it gives each star its primary and secondary image, not the higher-order ones."
        }
      },
      limitationsTitle: "Limitations of the 2D simulator",
      limitationsIntro: "These limitations concern the 2D simulator. The 3D simulator integrates the same equations with the same solver, so they hold for it too, except the equatorial initial conditions: it can start from any latitude and in any direction.",
      webScopeTitle: "Physical model",
      beyondScopeTitle: "Coordinates and omitted effects",
      testParticleTitle: "Test-particle approximation",
      testParticleText: "The particle does not modify the Kerr–Newman spacetime: backreaction, self-force, and radiation reaction are not included.",
      stationaryGeometryTitle: "Fixed stationary geometry",
      stationaryGeometryText: "This is not a numerical-relativity evolution of a dynamical spacetime.",
      neutralParticlesTitle: "Neutral test particles",
      neutralParticlesText: "The web simulator integrates geodesics without Lorentz-force dynamics.",
      equatorialConditionsTitle: "Equatorial initial conditions",
      equatorialConditionsText: "In the 2D simulator the initial state uses \\(\\theta_0=\\pi/2\\) and \\(v^\\theta_0=0\\); the complete coordinate state is integrated and preservation of the plane is monitored numerically.",
      coordinatesTitle: "Boyer–Lindquist coordinates",
      coordinatesText: "They are natural for stationary Kerr–Newman geometry but have a coordinate singularity at the horizons; the solver stops near the outer horizon and does not imply that the physical particle ends there.",
      coordinatePlotTitle: "Coordinate visualization",
      coordinatePlotText: "The plot \\(x=r\\cos\\phi\\), \\(y=r\\sin\\phi\\) is not a Euclidean embedding of curved spacetime, and neither is the 3D scene.",
      theoryTitle: "Theoretical Background",
      theoryIntro: "“Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric” starts from mass, charge, and angular momentum and reaches the Kerr–Newman metric through Einstein–Maxwell, Reissner–Nordström, Kerr, and Boyer–Lindquist coordinates. It also covers horizons, the ergoregion, geodesics, and numerical integration.",
      theoryDocumentLabel: "English PDF · 86 pages",
      theoryDocumentDescription: "It documents the formulas, conventions, units, and physical quantities actually used by the simulator.",
      demoEyebrow: "2D Simulator",
      demoTitle: "Equatorial Kerr–Newman geodesics",
      demoIntro: "Geometry updates immediately; the geodesic is recalculated only when Run Simulation is pressed.",
      controlsTitle: "Parameters and initial conditions",
      physicalUnits: "Physical",
      geometrizedUnits: "Geometrized",
      unitsStatement: "Geometrized units: G = c = 4πε₀ = 1. Integration additionally uses M = 1.",
      massLabelPhysical: "Mass M (M☉)",
      massLabelGeometrized: "Geometrized mass M (km)",
      chargeLabelPhysical: "Charge Q (C)",
      chargeLabelGeometrized: "Geometrized charge Q (km)",
      angularMomentumLabelPhysical: "Angular momentum J (kg·m²/s)",
      angularMomentumLabelGeometrized: "Geometrized angular momentum J (km²)",
      massEquivalent: "Equivalent in kg",
      testObject: "Test object",
      photon: "Photon",
      massiveParticle: "Massive particle",
      preset: "Preset",
      customOption: "Custom",
      activePreset: "Active preset",
      customConfiguration: "Custom configuration",
      advancedSettings: "Advanced settings",
      initialRadius: "Initial radius r₀ / M",
      specificEnergy: "Specific energy E",
      axialMomentum: "Axial angular momentum L_z / M",
      impactParameter: "Impact parameter b = L_z/E",
      radialDirection: "Radial direction",
      ingoing: "Ingoing",
      outgoing: "Outgoing",
      runSimulation: "Run Simulation",
      geometryLive: "Geometry properties are up to date. Press Run Simulation to reintegrate the trajectory.",
      initialConditionsChanged: "Initial conditions changed. Press Run Simulation to calculate the new trajectory.",
      presets: {
        photonInclined: "Inclined photon — Kerr (lat. 20°, az. 100°, elev. 30°)",
        massiveInclined: "Inclined massive orbit — north (lat. 23°, az. 110°, elev. 20°)",
        massiveInclinedSchwarzschild: "Inclined massive orbit — Schwarzschild (no spin)",
        photonCircular: "Circular photon — Schwarzschild r = 3M",
        photonCapture: "Photon capture — Kerr a* = 0.7",
        photonScattering: "Photon scattering — Schwarzschild",
        massiveCircular: "Circular massive orbit — Schwarzschild r = 8M",
        massiveInfall: "Massive infall — Kerr a* = 0.7",
        massiveFlyby: "Massive flyby — Schwarzschild",
        massiveChargedInfall: "Massive infall — Reissner-Nordström q* = 0.9",
        massiveIscoPrograde: "Massive orbit at the ISCO — Kerr a* = 0.7 (prograde)",
        massiveIscoRetrograde: "Massive orbit at the ISCO — Kerr a* = 0.7 (retrograde)",
        photonSpherePrograde: "Photon at the photon sphere — Kerr a* = 0.7 (prograde)",
        photonSphereRetrograde: "Photon at the photon sphere — Kerr a* = 0.7 (retrograde)"
      },
      currentSpacetime: "Current spacetime",
      propertiesTitle: "Black-hole properties",
      massProperty: "M",
      chargeProperty: "Q",
      angularMomentumProperty: "J",
      spinLength: "a = J/M",
      dimensionlessSpin: "a*",
      outerHorizon: "Outer horizon r₊",
      innerHorizon: "Inner horizon r₋",
      staticLimit: "Outer equatorial static limit",
      extremality: "M² − a² − Q²",
      isco: "Equatorial ISCO",
      photonOrbit: "Equatorial photon orbit/region",
      notAvailable: "Not available in web simulator",
      horizonAbsent: "None",
      prograde: "prograde",
      retrograde: "retrograde",
      overExtremalWarning: "The selected parameters are over-extremal: M² < a² + Q². They do not describe a black hole with an event horizon; horizon visualization is disabled.",
      metricTitle: "Current metric",
      metricCoordinates: "Complete line element in Boyer–Lindquist coordinates with signature (−+++).",
      visualizationTitle: "Equatorial geodesic visualization — θ = π/2",
      visualizationNote: "Boyer–Lindquist coordinate projection x = r cosφ, y = r sinφ; this is not a Euclidean embedding of curved spacetime.",
      shadowPanel: {
        title: "Shadow seen by a distant observer — α(β)",
        navLabel: "Black hole shadow",
        note: "Bardeen celestial coordinates (α, β) on the screen plane, in units of M. The edge is made of photons that skim the Kerr–Newman spherical photon orbits: it is computed by the physics module, without ray tracing.",
        inclination: "Observer inclination θₒ from the spin axis",
        canvasLabel: "Shadow contour α(β) on the screen plane",
        edge: "Shadow edge",
        schwarzschild: "Schwarzschild, radius 3√3 M",
        horizontalRange: "Horizontal extent α",
        height: "Height",
        centerShift: "Horizontal shift of the center",
        photonOrbits: "Spherical photon orbit radii rₚ",
        noShadow: "No contour for these parameters: the spacetime has no horizon, or it is exactly extremal with spin."
      },
      trajectory: "Trajectory",
      initialPoint: "Initial point",
      outerEventHorizon: "Outer event horizon",
      innerEventHorizon: "Inner horizon",
      ergoregion: "Equatorial ergoregion",
      numericalChecks: "Numerical checks",
      liveChecksIntro: "Diagnostics for the trajectory selected and run by the visitor.",
      normalizationError: "Maximum normalization error",
      energyChange: "Maximum relative ΔE",
      momentumChange: "Maximum relative ΔL_z",
      thetaDrift: "Maximum equatorial drift |θ − π/2|",
      stopReason: "Integration stop",
      calculationDetails: "Calculation details",
      currentMetric: "Metric at the initial point",
      inverseMetric: "Inverse metric at the initial point",
      initialVector: "Initial four-velocity/four-wavevector",
      integrationParameters: "Integration parameters",
      firstRk4Step: "First RK4 step from the initial state",
      calculationCoordinates: "coordinates",
      calculationState: "state",
      calculationIntegrator: "integrator",
      calculationStep: "step",
      calculationMaximumInterval: "maximum affine/proper-time interval",
      calculationCompletedInterval: "completed interval",
      calculationStoredPoints: "stored trajectory points",
      christoffelDetails: "Nonzero Christoffel symbols at the initial point",
      backToProjects: "Back to Projects",
      initialConditionError: "Invalid initial condition",
      simulationReady: "Simulation completed.",
      canvasFallback: "Equatorial geodesic plot",
      unitsSelectorLabel: "Units selector",
      errors: {
        invalidConfiguration: "Enter finite numeric parameters and valid initial conditions.",
        invalidLocalConditions: "Invalid position, angles or local speed.",
        invalidLocalFrame: "A local ZAMO frame is not available at this position.",
        coordinateAxis: "Position too close to the polar axis: numerical coordinate limitation.",
        outerHorizon: "Position too close to the outer horizon.",
        singularState: "Position too close to the singularity.",
        localPrecision: "Speed or energy is too extreme to preserve numerical normalization precision.",
        invalidMass: "Mass must be finite and positive.",
        invalidMetric: "Singular or invalid Boyer–Lindquist metric state.",
        nonInvertibleMetric: "The metric is not invertible.",
        nonRealRadialVelocity: "The selected E and L_z do not produce a real radial velocity at r₀.",
        insideOuterHorizon: "r₀ must lie outside the outer horizon in Boyer–Lindquist coordinates.",
        unexpected: "Unexpected numerical error. Check the parameters and initial conditions."
      },
      convergence: {
        order: "Observed order (steps h, 2h, 4h)",
        error: "Position error at equal λ",
        upperBound: "upper bound",
        interval: "Compared interval",
        points: "points",
        pending: "Computing…",
        unavailable: "Estimate unavailable",
        chartTitle: "Difference between successive steps",
        chartDesc: "Largest position difference between the runs at steps h and 2h and between the runs at steps 2h and 4h, on logarithmic scales, with the slope-4 line expected for RK4.",
        validationChartTitle: "Error versus step",
        validationChartDesc: "Error of the final radius against the exact solution for steps 0.08, 0.04, 0.02 and 0.01, on logarithmic scales, with the slope-4 line expected for RK4.",
        stepAxis: "step h",
        differenceAxis: "difference (M)",
        errorAxis: "error (M)",
        slope: "slope 4",
        legend: "Dots: computed values; dashed line: slope 4, expected for RK4.",
        reasons: {
          roundOff: "The differences between the steps are at round-off level: the truncation error is negligible, as on exact circular orbits, and the value shown is an upper bound.",
          orderOutOfRange: "The observed order is far from 4, so Richardson's estimate is not reliable for this trajectory.",
          stopMismatch: "The runs at different steps stop for different reasons: the trajectories differ qualitatively and the estimate is not reliable.",
          tooShort: "The trajectory is too short to compare the runs at two or more points."
        }
      },
      stopReasons: {
        coordinateAxis: "Stopped at the polar coordinate boundary, not a physical capture",
        maximumInterval: "Maximum integration interval reached",
        maximumSteps: "Maximum number of steps reached before the end of the interval",
        outerHorizon: "Stopped at a safety margin (0.12 M) just outside the horizon: Boyer–Lindquist coordinates become singular exactly there, so integrating any further cannot be trusted",
        singularState: "Approach to the singular state",
        escapedToLarge: "Escaped to large distance: the set escape radius was reached",
        invalidMetric: "Singular or invalid metric state",
        steppedPastCenter: "Stopped: one integration step jumped past r = 0. The fixed step is too long for this motion, close to a singularity without a horizon or at a very high energy",
        nonFinite: "Non-finite numerical values"
      }
    },
    cv: {
      eyebrow: "CV / Resume",
      title: "Academic CV",
      intro: "A concise overview of my academic path, research, and principal projects. The complete PDF remains available for download.",
      downloadDisabled: "PDF CV not uploaded yet",
      downloadCv: "Download CV",
      educationTitle: "Education",
      distinctionsTitle: "Academic distinctions",
      researchTitle: "Ongoing research projects",
      researchLines: [
        {
          meta: "2026 – ongoing · Supervised by Prof. Noemi Frusciante",
          title: "Black Holes in Modified Gravity and the Rezzolla–Zhidenko Parametrization",
          description: "Preparatory work for a study of families of modified-gravity actions whose black-hole solutions are described with the Rezzolla–Zhidenko parametrization. A first note, completed, shows that with the parametrization truncated at any order the vacuum Einstein equations admit only Schwarzschild: nonzero deviation coefficients require a different action. A second note, ongoing, extends the Emparan–Martínez construction of horizon mergers in the extreme mass-ratio limit to static, spherically symmetric metrics, with the first-order corrections around Schwarzschild and the conditions under which it describes an actual merger in modified gravity.",
          notes: ["truncated-rezzolla-zhidenko-vacuum", "emr-horizon-mergers-null-geodesics"]
        },
        {
          meta: "2026 – ongoing · Supervised by Dr Lorenzo Ubaldi",
          title: "Scalar QED and Vacuum Polarization in de Sitter",
          description: "I extracted the order-e² term of the Pauli-Villars regularized scalar Schwinger current. I then used the heat-kernel method to derive the universal logarithmic coefficient of the field-strength counterterm δ₃ in de Sitter and used the linear current to fix a finite subtraction for the chosen electric profile.",
          notes: ["order-e0-scalar-function-f-phi", "de-sitter-scalar-vacuum-polarization"]
        }
      ],
      skillsTitle: "Technical skills",
      projectsTitle: "Selected projects",
      courseworkTitle: "Coursework",
      completedCourseworkTitle: "Completed Coursework",
      currentCourseworkTitle: "Current Coursework",
      plannedCourseworkTitle: "Planned coursework — Third year",
      gradeHonours: "30/30 with honours",
      gradeFull: "30/30",
      activitiesTitle: "Academic activities / schools",
      schoolTitle: "Physics in Ljubljana 2026",
      schoolDetails: "International Summer School, Ljubljana, 5–11 July 2026.",
      outreachTitle: "PONYS — Physics and Optics Naples Young Students",
      outreachDetails: "Science communicator since 2026: participant and organiser of “Physics in Fabula”, events in bookshops and libraries where physics concepts are explained to children through fairy tales.",
      languagesTitle: "Languages",
      languagesText: "Italian — native; English — fluent (IELTS 8).",
      additionalTitle: "Additional interests",
      additionalText: "Chess; history; LLMs.",
      curiositiesTitle: "Fun facts about me",
      curiositiesText: "Member of Mensa Italia since 2025, with an IQ of 151 (99.97th percentile).",
      viewProject: "Open project"
    },
    contact: {
      eyebrow: "Contact",
      title: "Contact",
      intro: "For academic contact or information about projects, you can use one of the emails below or visit my GitHub profile.",
      academicEmail: "Academic email",
      personalEmail: "Personal email"
    },
    articleFourier: {
      eyebrow: "Example article",
      title: "Fourier Series",
      date: "Date placeholder",
      abstract: "A compact example of a scientific article with LaTeX formulas, Python code, and an editable structure.",
      section1Title: "General idea",
      section1Text: "Fourier series describe periodic functions as combinations of sines and cosines. For a function with period \\(2\\pi\\), a common form is:",
      section2Title: "Coefficients",
      section2Text: "The coefficients measure how much each harmonic mode contributes to the function. In real notation:",
      section3Title: "Computational example",
      section3Text: "A simple script can approximate a square wave by summing odd harmonics.",
      section4Title: "Why it matters",
      section4Text: "Fourier series connect mathematical analysis and physics: they appear in wave motion, heat conduction, signal analysis, and numerical methods."
    },
    lists: {
      researchInterests: ["Theoretical Physics", "General Relativity & Black-Hole Physics", "Quantum Field Theory", "Quantum Field Theory in Curved Spacetime", "Cosmology", "Mathematical Physics"],
      fourierTags: ["Analysis", "Mathematical Physics", "Python"]
    },
    skills: {
      Physics: ["Electromagnetism", "General Relativity", "Cosmology", "Laboratory Data Analysis"],
      Mathematics: ["Differential Geometry", "Linear Algebra", "Mathematical Methods for Physics"],
      Programming: ["Python", "JavaScript", "HTML", "CSS"],
      "Python Libraries": ["NumPy", "SciPy", "Matplotlib", "Pandas", "SymPy"],
      Tools: ["LaTeX", "GitHub", "Jupyter Notebook"],
      Languages: ["Italian", "English"]
    },
    projectItems: [
      {
        id: "pendolo-semplice-numerico",
        title: "Nonlinear Simple Pendulum",
        short: "Numerical simulation of a simple pendulum without the small-angle approximation.",
        detail: "The nonlinear equation is integrated numerically to study angular position, velocity, and acceleration over time.",
        type: "Numerical simulation",
        tech: ["Python", "NumPy", "SciPy", "Matplotlib", "Jupyter"],
        status: "Available",
        url: "projects/pendolo-semplice-numerico.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Pendolo-semplice",
        preview: "Nonlinear pendulum",
        overview: "This project connects the physical model of a simple pendulum with its computational implementation. It retains the nonlinear sin(θ) term, allowing it to describe oscillations for which the harmonic approximation is no longer adequate.",
        method: "The equation θ''(t) + (g/L) sin(θ(t)) = 0 is rewritten as a first-order system and integrated with scipy.integrate.solve_ivp from the initial angle and angular velocity.",
        results: [
          "Calculation of angular position θ(t).",
          "Calculation of angular velocity ω(t).",
          "Calculation of angular acceleration α(t) = −(g/L) sin(θ).",
          "Generation of three separate plots available in the repository."
        ],
        requirements: "Python with NumPy, SciPy, and Matplotlib; Jupyter is only required to open and run the notebook."
      },
      {
        id: "pendolo-piccole-oscillazioni",
        title: "Pendulum for Small Oscillations",
        short: "Analytical study of the pendulum in the small-oscillation limit.",
        detail: "The approximation sin(θ) ≈ θ turns the system into a harmonic oscillator and gives an analytical description of its motion and period.",
        type: "Analytical model",
        tech: ["Python", "NumPy", "Matplotlib", "Jupyter"],
        status: "Available",
        url: "projects/pendolo-piccole-oscillazioni.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Pendolo-semplice",
        preview: "Small oscillations",
        overview: "This project studies the simple pendulum in the regime where the angle, expressed in radians, is small enough for the sine linearization to remain valid.",
        method: "Using sin(θ) ≈ θ, the equation becomes θ''(t) + (g/L)θ(t) = 0. The solution is harmonic, with natural frequency √(g/L) and period T = 2π√(L/g), determined together with the initial conditions.",
        results: [
          "Analytical solution for angular position, velocity, and acceleration.",
          "Calculation of the pendulum's natural period.",
          "Plots of the three dynamical quantities.",
          "A basis for comparing the linearized and nonlinear models."
        ],
        requirements: "Python with NumPy and Matplotlib; Jupyter is only required to open and run the notebook."
      },
      {
        id: "derivate-simboliche",
        title: "Symbolic Derivatives in Python",
        short: "Guided examples of symbolic differentiation with explicit functional dependencies.",
        detail: "A SymPy-based educational tool for ordinary, partial, and composite derivatives and the terms of the Euler-Lagrange equation.",
        type: "Symbolic calculation",
        tech: ["Python", "SymPy"],
        status: "Available",
        url: "projects/derivate-simboliche.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/strumenti-calcolo",
        preview: "Symbolic derivatives",
        overview: "This project shows how Python can support the study of mathematical methods by clearly distinguishing independent variables, functions, and functional dependencies.",
        method: "SymPy can define symbols, unspecified functions, and formal derivatives. The script uses symbols(), Function(), and diff() to keep the relationship between mathematical notation and implementation readable.",
        results: [
          "First and second derivatives of a single-variable function.",
          "Partial and mixed derivatives of a multivariable function.",
          "Total derivative of a composite function V(q(t)).",
          "Construction of the symbolic terms in the Euler-Lagrange equation."
        ],
        requirements: "Python and SymPy; the script can be run directly from the terminal without interactive input."
      },
      {
        id: "lambda-cdm",
        tier: "featured",
        featuredRank: 3,
        title: "ΛCDM",
        short: "An educational project that calculates and visualizes the evolution of a Lambda-CDM model as a function of the scale factor a.",
        detail: "It compares the normalized Hubble parameter with the physical one and shows the contributions from radiation, baryons, cold dark matter, total matter, and the cosmological constant.",
        type: "Cosmological model",
        tech: ["Python", "NumPy", "Matplotlib"],
        status: "Available",
        url: "projects/lambda-cdm.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/LambdaCDM",
        preview: "ΛCDM",
        overview: "The project calculates and visualizes the evolution of a Lambda-CDM model as a function of the scale factor a, comparing the normalized Hubble parameter with the physical one.",
        method: "It uses the first Friedmann equation in normalized form, E²(a) = H²(a)/H0², including contributions from radiation, baryons, cold dark matter, curvature, and the cosmological constant, and directly calculates H²(a) = H0² E²(a).",
        results: [
          "Determines radiation-matter equality.",
          "Determines matter-Lambda equality.",
          "Numerically calculates the transition from decelerated to accelerated expansion.",
          "Generates a plot of E(a) and a plot of the physical Hubble parameter H(a), together with their fractional contributions."
        ],
        requirements: "Python 3 with NumPy and Matplotlib."
      },
      {
        id: "secondbrain-agent-ecosystem",
        tier: "featured",
        featuredRank: 4,
        title: "Second Brain Agent Ecosystem",
        tech: ["Python", "Node.js", "Qdrant", "MCP", "Ruflo", "CAO"],
        status: "Release candidate",
        url: "projects/secondbrain-agent-ecosystem.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/secondbrain-agent-ecosystem",
        repositoryAction: true,
        preview: "Second Brain",
        short: "A local macOS environment combining knowledge organization, semantic search, and collaboration between AI agents.",
        detail: "A dashboard brings together the document Librarian, Second Brain search, and Claude–Codex–Antigravity teams coordinated through Ruflo and CLI Agent Orchestrator.",
        type: "Knowledge management and AI agent coordination",
        overview: "Second Brain Agent Ecosystem connects a local knowledge archive with tools for consulting it and coordinating development work. The macOS dashboard tracks documents, services, and teams; agents access canonical notes through a read-only MCP. The project integrates third-party tools and providers and is not affiliated with their vendors.",
        method: "Documents move from ingestion to the Librarian, whose deterministic executor applies validated transactions to canonical notes. Qdrant and local embeddings support semantic search without AI provider calls. In development teams, the coordinating session is the only project writer; Ruflo manages tasks and memory, while CAO runs workers against redacted snapshots. Review favors a provider other than the author and explicitly labels any fallback without independent review.",
        results: ["Local dashboard for service status, the document queue, and team activity.", "A Librarian that processes documents and updates knowledge through validated transactions.", "Local semantic search and access to notes and relationships through read-only MCP tools.", "Coordination of Claude, Codex, and Antigravity with bounded roles and cross-provider review."],
        requirements: "macOS, Python 3.12+, Node.js 20+, npm, a local vault, CAO, tmux, Poppler, and Tesseract. At least one authenticated AI client is required; at least two providers are needed for independent review. VS Code is optional. Search uses local compute, while AI tasks may consume provider quota. The release candidate has checks still pending, documented in the repository."
      },
      {
        id: "mira",
        tier: "featured",
        featuredRank: 2,
        title: "MIRA — Modelling, Inference, Regression & Analysis",
        short: "An interactive web platform for analyzing, visualizing, and fitting scientific data, accessible even to people who do not yet know Python or scientific programming.",
        detail: "Jointly designed and developed on an equal footing by Andrea Giannuzzi and Davide Alvino, it maintains a workflow geared toward scientific analysis.",
        type: "Scientific data-analysis web platform",
        status: "Web app available",
        url: "projects/mira.html",
        liveUrl: "https://mira.mira-fit-project.workers.dev/it/",
        preview: "MIRA",
        overview: "MIRA — Modelling, Inference, Regression & Analysis is an interactive web platform for the analysis, visualization, and fitting of scientific data, jointly designed and developed on an equal footing by Andrea Giannuzzi and Davide Alvino. It is designed to make data-analysis tools normally used through programming environments accessible even to people who do not yet know Python or scientific programming, while maintaining a workflow suited to scientific analysis.",
        method: "The workflow integrates analysis, visualization, and fitting in an environment geared toward scientific analysis, suited both to people approaching these tools without Python knowledge and to those seeking a scientific-analysis workflow.",
        results: [
          "Interactive analysis and visualization of scientific data.",
          "Data fitting within the same workflow.",
          "Access to the tools without prior Python knowledge, while retaining an approach suited to scientific analysis."
        ],
        requirements: "Browser access; no prior Python knowledge is required."
      },
      {
        id: "kerr-newman-black-hole-simulator",
        tier: "featured",
        featuredRank: 1,
        title: "Kerr–Newman Black Hole Simulator",
        short: "Interactive web demo for equatorial geodesics in Kerr–Newman geometry.",
        detail: "It constructs the metric, analytic derivatives, and Christoffel symbols to integrate null and timelike geodesics with RK4 directly in the browser, in both a 2D view and a 3D view with an accretion disk and gravitational lensing.",
        type: "Relativistic simulation",
        tech: ["JavaScript", "Canvas 2D", "General relativity", "RK4"],
        status: "2D and 3D simulator available",
        url: "black-hole-simulator.html",
        githubUrl: "https://github.com/Andrea-Giannuzzi/Kerr-Newman-Black-Hole-Simulator",
        repositoryAction: true,
        preview: "Kerr–Newman",
        overview: "The Web Demo visualizes equatorial motion of photons and neutral massive particles in Schwarzschild, Reissner–Nordström, Kerr, and Kerr–Newman spacetimes.",
        method: "The solver constructs the full Boyer–Lindquist metric, inverts it numerically, computes analytic derivatives and Christoffel symbols, and then integrates the complete geodesic state.",
        results: [
          "Physical and geometrized M, Q, and J parameters.",
          "Presets for orbits, capture, scattering, infall, and flybys.",
          "Black-hole properties, conservation checks, and tensor details.",
          "Responsive equatorial coordinate visualization on Canvas 2D."
        ],
        requirements: "Modern browser with JavaScript and Canvas 2D; no backend or build process."
      }
    ],
    researchItems: [
      {
        "id": "emr-horizon-mergers-null-geodesics",
        "title": "Null Geodesics and Horizon Mergers in the Extreme Mass-Ratio Limit",
        "summary": "Two notes on head-on black hole mergers in the extreme mass-ratio limit, from the geometric construction of the horizon to analytic expressions for the geodesic integrals in a Rezzolla-Zhidenko metric.",
        "date": "November 15, 2026",
        "status": "Ongoing Research project",
        "formatLabel": "Document",
        "format": "PDF in English",
        "context": "When one black hole is much heavier than the other, the merger horizon is built by following null geodesics backwards from the final, locally planar horizon: this is the Emparan-Martínez construction in Schwarzschild. The question is which assumptions are needed to apply it to a specific theory of modified gravity. Together with the note on the truncated Rezzolla-Zhidenko parametrization, it is preparatory work for a study of families of modified-gravity actions whose black-hole solutions are described with the Rezzolla-Zhidenko parametrization. Work supervised by Prof. Noemi Frusciante.",
        "contribution": "I derived the null-geodesic quadratures for static, spherically symmetric, asymptotically flat metrics. I worked out the first-order corrections around Schwarzschild, accounting for the moving integration endpoints, and set out the conditions for applying the construction to a solution of a modified theory of gravity.",
        "methods": [
          "Rindler limit of the large black hole's horizon and surface gravity.",
          "Geodesic Lagrangian derived from the free-particle action; first integrals in the orbital plane.",
          "Quadratures of the null geodesics with future boundary conditions.",
          "Caustics and critical generators of the merger surface.",
          "Example: field equations of metric f(R) gravity derived variationally.",
          "First-order perturbations with moving endpoints: implicit function theorem and Leibniz's rule."
        ],
        "results": [
          "First-order horizon displacement: δr_h = −r₀ a(r₀) = −r₀ b(r₀), which requires a(r₀) = b(r₀).",
          "Variation of the critical generators q_c and q_* through the implicit function theorem and Leibniz's rule, including the moving-endpoint contribution instead of an apparent divergence.",
          "Six conditions for applying the construction to a specific theory: a metric from an actual solution, scale separation in the EMR limit, causal propagation along the metric's null geodesics, classification of the generators, observability of the durations, and the degeneracy between modified gravity and matter in general relativity.",
          "Exact check of the Schwarzschild limit and integral formulation of the geometric merger duration and of the area ratio."
        ],
        "referenceTitle": "References",
        "references": [
          {
            "title": "Exact Event Horizon of a Black Hole Merger",
            "identifier": "R. Emparan, M. Martínez (2016) · arXiv:1603.00712v3",
            "url": "https://arxiv.org/abs/1603.00712v3",
            "note": "Starting construction of the horizon and the Schwarzschild benchmark."
          },
          {
            "title": "f(R) Theories of Gravity, §II",
            "identifier": "T. P. Sotiriou, V. Faraoni (2010) · arXiv:0805.1726",
            "url": "https://arxiv.org/abs/0805.1726",
            "note": "Action and field equations in the metric f(R) formalism."
          },
          {
            "title": "f(R) Theories, §2",
            "identifier": "A. De Felice, S. Tsujikawa (2010) · arXiv:1002.4928",
            "url": "https://arxiv.org/abs/1002.4928",
            "note": "Action and field equations in the metric f(R) formalism."
          }
        ],
        "abstract": "The geometric content of the method of Emparan and Martínez is made explicit, and a possible generalization to static, spherically symmetric, asymptotically flat metrics is derived without assuming the geodesic Lagrangian as a postulate. Identities established from geometry alone are distinguished from the assumptions, which are not automatic, required for the constructed congruence to represent the horizon of an actual merger in modified gravity. The geodesic quadratures, the conditions for the critical generators, an integral formulation of the geometric merger duration, and first-order perturbative corrections are derived. The field equations of metric f(R) theories are derived variationally as an example, without prematurely choosing a specific alternative theory.",
        "pdf": "assets/research-emr-horizon-mergers-null-geodesics.pdf",
        "documentTitle": "Research notes",
        "noteLabel": "November note",
        "noteTitle": "Null geodesics and the geometry of horizon mergers in the extreme mass-ratio limit: a formalism for modified gravity",
        "workingNote": {
          "noteLabel": "December note",
          "noteTitle": "Extreme-mass-ratio head-on mergers with a Rezzolla-Zhidenko black hole",
          "date": "December 18, 2026",
          "contribution": "I obtained analytic representations of the geodesic quadratures for a head-on merger in which the smaller black hole is described by the Rezzolla-Zhidenko metric truncated at finite order.",
          "methods": [
            "Rewrite the truncated continued fractions as rational functions of the compact radial coordinate.",
            "Factor the polynomials in the deflection integrand and identify the Lauricella integral representation.",
            "Use a binomial expansion of the integrand and integrate term by term using partial fractions."
          ],
          "results": [
            "Analytic expression for the deflection integral in terms of a Lauricella hypergeometric function.",
            "Power series in the impact parameter, with coefficients given by rational integrals that can be evaluated by partial fractions.",
            "Series expressions for the time difference relative to the radial generator and for the geometric duration of the merger. The point where the horizons first meet is determined by an implicit equation."
          ],
          "abstract": "The note studies the horizon of a head-on merger in the extreme mass-ratio limit, with the smaller black hole described by the Rezzolla-Zhidenko parametrization. The deflection integral is expressed in terms of a Lauricella hypergeometric function and as a power series in the impact parameter. The series coefficients are rational integrals that can be evaluated by partial fractions. The same integrals appear in the series for the time difference relative to the radial generator and for the geometric duration of the merger.",
          "pdf": "assets/research-emr-rezzolla-zhidenko-head-on-mergers.pdf"
        },
        "relatedDocument": {
          "label": "Theoretical foundations",
          "title": "Gauss-Bonnet Gravity: Mathematical Foundations and Black Hole Solutions",
          "description": "This note derives the equations governing static black holes in Einstein-scalar-Gauss-Bonnet gravity and analyzes horizon regularity. It examines the underlying geometry used by Frassino, Lopes, and Rocha to study horizon mergers in the extreme mass-ratio limit.",
          "pdf": "assets/research-gauss-bonnet-gravity.pdf"
        }
      },
      {
        "id": "truncated-rezzolla-zhidenko-vacuum",
        "title": "The Truncated Rezzolla–Zhidenko Parametrization and the Vacuum Einstein Equations",
        "summary": "Which metrics of the Rezzolla–Zhidenko family, truncated at a finite order, solve the vacuum Einstein equations exactly: only Schwarzschild.",
        "date": "November 16, 2026",
        "status": "Completed research note",
        "formatLabel": "Document",
        "format": "PDF in Italian",
        "context": "The Rezzolla–Zhidenko parametrization describes static, spherically symmetric black-hole metrics in metric theories of gravity through a compact radial coordinate and continued fractions. The note determines which metrics of the family, truncated at an arbitrary finite order, satisfy the vacuum Einstein equations exactly, with zero cosmological constant. Together with the note on horizon mergers in the extreme mass-ratio limit, it is preparatory work for a study of families of modified-gravity actions whose black-hole solutions are described with this parametrization. Work supervised by Prof. Noemi Frusciante.",
        "contribution": "Direct computation of the connection, the Ricci tensor and the Einstein tensor for generic metric functions, and necessary and sufficient conditions on the RZ coefficients, valid at every truncation level.",
        "methods": [
          "Metric in areal coordinates with F = N_i² and H = F/B_i²; compact coordinate x = 1 − r₀/r.",
          "Christoffel symbols and all components of the Ricci tensor, including the off-diagonal ones.",
          "Einstein tensor in mixed components and solution of the vacuum system.",
          "Translation of the conditions into the continued-fraction coefficients at an arbitrary level."
        ],
        "results": [
          "G_μν = 0 for r > r₀ if and only if the metric is Schwarzschild with M = r₀/2, that is ε = a₀ = b₀ = a₁ = b₁ = 0.",
          "Necessity and sufficiency checked by substituting the solution into every equation.",
          "Every level contains Schwarzschild, but not every choice of coefficients is a solution.",
          "Counterexample: a regular truncation that does not solve the vacuum equations."
        ],
        "referenceTitle": "References",
        "references": [
          {
            "title": "New Parametrization for Spherically Symmetric Black Holes in Metric Theories of Gravity",
            "identifier": "L. Rezzolla, A. Zhidenko (2014) · arXiv:1407.3086v2",
            "url": "https://arxiv.org/abs/1407.3086v2",
            "note": "Section II: form of the metric, compact radial coordinate and continued-fraction parametrization."
          },
          {
            "title": "Lecture Notes on General Relativity, §7: The Schwarzschild Solution and Black Holes",
            "identifier": "S. M. Carroll (1997)",
            "url": "https://www.preposterousuniverse.com/wp-content/uploads/grnotes-seven.pdf",
            "note": "Birkhoff's theorem; in the note the result is derived directly from the vacuum equations."
          }
        ],
        "abstract": "The note determines which metrics of the Rezzolla–Zhidenko family, truncated at a finite level, satisfy the vacuum Einstein equations exactly, in the static case, in four dimensions and with zero cosmological constant. The proof computes the connection, the Ricci tensor, the curvature scalar and the Einstein tensor, solves all the vacuum equations and translates the result into the RZ coefficients. Under the regularity assumptions and boundary conditions of the note, the only geometry allowed at every level is Schwarzschild, with M = r₀/2.",
        "pdf": "assets/research-truncated-rezzolla-zhidenko-vacuum.pdf"
      },
      {
        "id": "de-sitter-scalar-vacuum-polarization",
        "reference": {
          "title": "Classical constant electric fields and the Schwinger effect in de Sitter",
          "identifier": "arXiv:2508.14973v2",
          "url": "https://arxiv.org/abs/2508.14973v2"
        },
        "title": "Scalar QED Vacuum Polarization in de Sitter Space",
        "summary": "Four notes on one-loop vacuum polarization and the linear response to a classical electric field in de Sitter space.",
        "date": "September 10, 2026",
        "status": "Ongoing research project",
        "formatLabel": "Document",
        "format": "PDF in English",
        "context": "This project investigates how to formulate the one-loop scalar contribution to photon vacuum polarization directly in de Sitter space. The notes derive the universal logarithmic coefficient of the field-strength counterterm and use the linear Schwinger current to fix a finite subtraction for a specified electric background. The matching between the retarded kernel and the current remains open. Work supervised by Dr Lorenzo Ubaldi.",
        "contribution": "I developed four connected notes on the free propagators, the local divergence and the polarization kernel. In a separate note, I derived the order-e² term of the Pauli-Villars regularized scalar current, which enters the finite subtraction.",
        "methods": [
          "Hankel modes, the invariant hypergeometric form and the closed-time-path formalism.",
          "Heat kernel, proper-time and dimensional regularization.",
          "Covariant bitensors, a finite-part prescription and the weak-field expansion."
        ],
        "results": [
          "Proper-time and dimensional regularization give the same local ultraviolet coefficient.",
          "The Proca model at M² = -2H² admits the classical electric profile. The analytically continued correlator violates positivity.",
          "In the conformal case, the current condition and the reference form-factor prescription give different finite terms."
        ],
        "developmentTitle": "Open calculation",
        "development": "The retarded kernel still needs to be convolved with the regulated electric profile and compared with the Pauli-Villars current, with control of the initial-surface terms and the removal of the cutoffs. Isolating a curvature effect requires a shared observable and renormalization condition.",
        "documentTitle": "Project documents",
        "documents": [
          {
            "title": "1. Scalar two-point function",
            "description": "Normalizes the Bunch-Davies modes and constructs the scalar two-point functions used in the loop.",
            "pdf": "Nuova%20ricerca/deSitter_scalar_propagator_step1%20%281%29.pdf"
          },
          {
            "title": "2. Heat kernel and ultraviolet counterterm",
            "description": "Derives the universal logarithmic coefficient of the field-strength counterterm using the heat-kernel expansion.",
            "pdf": "Nuova%20ricerca/deSitter_heat_kernel_step2%20%281%29.pdf"
          },
          {
            "title": "3. Vector modes and electric background",
            "description": "Derives the classical profile for a constant physical electric field and tests positivity of the analytically continued vector correlator.",
            "pdf": "Nuova%20ricerca/deSitter_vector_propagator_step3%20%281%29.pdf"
          },
          {
            "title": "4. Vacuum polarization and finite subtraction",
            "description": "Constructs the scalar-loop kernel and uses the linear current to fix a finite subtraction for the chosen background.",
            "pdf": "Nuova%20ricerca/deSitter_vacuum_polarization_step4%20%281%29.pdf"
          }
        ],
        "relatedDocument": {
          "label": "Related calculation",
          "title": "Order-e² contribution to the scalar Schwinger current",
          "pdf": "assets/research-order-e0-scalar-function-f-phi.pdf"
        }
      },
      {
        id: "order-e0-scalar-function-f-phi",
        title: "Extraction of the order-e⁰ contribution to the scalar function F_φ",
        summary: "Analytical study of the order-e⁰ contribution to F_φ in the Pauli–Villars regularized scalar current.",
        date: "August 15, 2026",
        status: "Research project",
        formatLabel: "Document",
        format: "PDF in English",
        context: "Investigation of the Schwinger current in de Sitter spacetime beyond and improving the Minkowski approximation used in the vacuum-polarization counterterm calculation. This is the overall research objective, not a completed result.",
        contribution: "Extraction and analytical study of the order-e⁰ contribution to the scalar function F_φ, which enters the order-e² scalar Schwinger current.",
        methods: ["Expansion in λ = eE/H² = O(e).", "Dependence μ² = μ₀² − λ².", "Digamma-function identities and the reflection relation."],
        results: ["Cancellation of apparent 1/λ² singularities.", "Analytical reduction of the remaining integral.", "Analytical consistency checks in relevant limits."],
        reference: {
          title: "Classical constant electric fields and the Schwinger effect in de Sitter",
          identifier: "arXiv:2508.14973v2",
          url: "https://arxiv.org/abs/2508.14973v2"
        },
        abstract: "The Pauli–Villars regularized scalar current in Eq. (3.11) of Ref. [1] already contains an overall factor e². Consequently, its contribution of order e² is obtained from the term of order e⁰ inside the square brackets. In this note I extract the corresponding constant term of the function Fφ(λ, μ) defined in Eq. (3.9), taking into account both λ = eE/H² = O(e) and the implicit dependence μ² = μ₀² − λ². The apparent 1/λ² singularities cancel, and the remaining integral can be reduced analytically by means of the reflection identity for the digamma function.",
        pdf: "assets/research-order-e0-scalar-function-f-phi.pdf"
      },
      {
        id: "kerr-newman-theoretical-foundations",
        documentId: "kerrNewmanTheory",
        title: window.PORTFOLIO_DOCUMENTS.kerrNewmanTheory.title.en,
        summary: "An advanced 86-page theoretical and expository project developed alongside the Kerr–Newman Black Hole Simulator to connect the physical formalism with its numerical implementation.",
        date: "August 18, 2026",
        status: "Theoretical Project",
        formatLabel: "Document",
        format: "PDF in English",
        contextTitle: "Project context",
        context: "A theoretical and expository treatment developed in parallel with the Kerr–Newman simulator. It organizes the foundations needed to understand the model without presenting original research results.",
        contributionTitle: "Theory-to-implementation connection",
        contribution: "It states the formulas, conventions, units, and physical quantities actually used by the Web Demo, connecting each theoretical step to the solver and numerical-integration choices.",
        methodsTitle: "Theoretical route",
        methods: ["Einstein–Maxwell equations and the roles of mass, charge, and angular momentum.", "Development through Reissner–Nordström, Kerr, and Boyer–Lindquist coordinates to Kerr–Newman.", "Geodesic formulation and conversion to the integrated numerical system."],
        resultsTitle: "Document coverage",
        results: ["Horizons and the ergoregion.", "Null and timelike geodesics.", "Simulator conventions, units, and physical quantities.", "Numerical implementation and trajectory integration."],
        referenceTitle: "Related project",
        reference: {
          title: "Kerr–Newman Black Hole Simulator",
          identifier: "Web Demo and numerical implementation",
          url: "black-hole-simulator.html"
        },
        documentTitle: "Theoretical project document",
        abstractTitle: "Project abstract",
        abstract: "“Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric” is an 86-page English theoretical and expository document that develops Kerr–Newman geometry from its limiting cases and documents its operational connection to the simulator."
      }
    ],
    noteSubjects: [
      {
        id: "electromagnetism",
        title: "Electromagnetism",
        url: "notes/electromagnetism/",
        description: "Notes on electric and magnetic fields, potentials, and the equations of electromagnetism."
      },
      {
        id: "analytical-mechanics",
        title: "Analytical Mechanics",
        url: "notes/analytical-mechanics/",
        description: "Notes on variational principles, Lagrangian formulation, and the dynamics of mechanical systems."
      },
      {
        id: "general-relativity",
        title: "Relativity",
        url: "notes/general-relativity/",
        description: "Notes on relativity, spacetime geometry, and gravity."
      },
      {
        id: "cosmology",
        title: "Cosmology",
        url: "notes/cosmology/",
        description: "Notes on cosmological models, the expansion of the universe, and key observables."
      },
      {
        id: "mathematical-methods",
        title: "Mathematical Methods for Physics",
        url: "notes/mathematical-methods/",
        description: "Notes on mathematical methods, analytical tools, and applications to physics."
      },
      {
        id: "computational-physics",
        title: "Computational Physics",
        url: "notes/computational-physics/",
        description: "Notes on numerical methods, simulations, data analysis, and computational workflows in Python."
      }
    ],
    noteItems: [
      {
        id: "electromagnetism-notes",
        subjectId: "electromagnetism",
        title: "Electromagnetism Notes",
        subject: "Electromagnetism",
        date: "August 14, 2026",
        status: "PDF available",
        description: "Electromagnetism notes available in PDF format.",
        url: "notes/electromagnetism/electromagnetism.html",
        pdf: "notes/electromagnetism/pdf/electromagnetism.pdf",
        pdfAvailable: true,
        readme: "Notes dedicated to electromagnetism, available as a PDF document.",
        abstract: "Collect the electromagnetism notes in a single document.",
        topics: ["Electromagnetism"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      },
      {
        id: "maxwell-electromagnetic-field-tensor",
        subjectId: "electromagnetism",
        title: "From Maxwell to the Electromagnetic Field Tensor",
        subtitle: "A Logical Construction of the Covariant Structure of Classical Electromagnetism",
        subject: "Electromagnetism",
        date: "August 17, 2026",
        status: "PDF available",
        description: "A treatment of the relativistic and covariant formulation of classical electromagnetism, from Maxwell's equations to the electromagnetic field tensor.",
        url: "notes/electromagnetism/maxwell-field-tensor.html",
        pdf: "notes/electromagnetism/pdf/from-maxwell-to-the-electromagnetic-field-tensor.pdf",
        pdfAvailable: true,
        readme: "A Logical Construction of the Covariant Structure of Classical Electromagnetism: a logical development of the covariant formulation of classical electromagnetism.",
        abstract: "Develop the four-current, relativistic Lorentz force, and electromagnetic field tensor through to the covariant form of Maxwell's equations.",
        topics: ["Four-current", "Relativistic Lorentz force", "Electromagnetic field tensor", "Antisymmetry of F_{μν}", "Relativistic relation between electric and magnetic fields", "Covariant Maxwell equations", "Differential forms and four-potential", "Charge conservation", "Gauge freedom"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      },
      {
        id: "lagrangian-mechanics",
        subjectId: "analytical-mechanics",
        title: "Analytical Mechanics Notes",
        subject: "Analytical Mechanics",
        date: "August 14, 2026",
        status: "PDF available",
        description: "Analytical mechanics notes available in PDF format.",
        url: "notes/analytical-mechanics/lagrangian-mechanics.html",
        pdf: "notes/analytical-mechanics/pdf/analytical-mechanics.pdf",
        pdfAvailable: true,
        readme: "Notes dedicated to analytical mechanics, available as a PDF document.",
        abstract: "Collect the analytical mechanics notes in a single document.",
        topics: ["Analytical mechanics"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      },
      {
        id: "spacetime-geometry",
        subjectId: "general-relativity",
        title: "Relativity Notes",
        subject: "Relativity",
        date: "August 14, 2026",
        status: "PDF available",
        description: "Relativity notes available in PDF format.",
        url: "notes/general-relativity/spacetime-geometry.html",
        pdf: "notes/general-relativity/pdf/relativity.pdf",
        pdfAvailable: true,
        readme: "Notes dedicated to relativity, available as a PDF document.",
        abstract: "Collect the relativity notes in a single document.",
        topics: ["Relativity"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      },
      {
        id: "kerr-newman-theory-relativity",
        subjectId: "general-relativity",
        documentId: "kerrNewmanTheory",
        title: window.PORTFOLIO_DOCUMENTS.kerrNewmanTheory.title.en,
        subject: "Relativity",
        date: "August 18, 2026",
        status: "PDF available — in English",
        description: "The complete document “Mass, Charge, and Angular Momentum: From Einstein–Maxwell to the Kerr–Newman Metric” supports the Kerr–Newman Black Hole Simulator.",
        abstract: "An 86-page theoretical and expository treatment developing the route from Einstein–Maxwell and Reissner–Nordström through Kerr and Boyer–Lindquist coordinates to Kerr–Newman, connecting the theory to the numerical implementation.",
        topics: ["Einstein–Maxwell", "Reissner–Nordström", "Kerr", "Kerr–Newman", "Boyer–Lindquist coordinates", "Horizons and ergoregion", "Geodesics", "Numerical implementation"],
        pdfAvailable: true,
        documentStatus: "English PDF available to open and download."
      },
      {
        id: "expanding-universe",
        subjectId: "cosmology",
        title: "Cosmology Notes",
        subject: "Cosmology",
        date: "August 14, 2026",
        status: "PDF available",
        description: "Cosmology notes available in PDF format.",
        url: "notes/cosmology/expanding-universe.html",
        pdf: "notes/cosmology/pdf/cosmology.pdf",
        pdfAvailable: true,
        readme: "Notes dedicated to cosmology, available as a PDF document.",
        abstract: "Collect the cosmology notes in a single document.",
        topics: ["Cosmology"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      },
      {
        id: "differential-geometry",
        subjectId: "mathematical-methods",
        title: "Mathematical Methods for Physics Notes",
        subject: "Mathematical Methods for Physics",
        date: "August 14, 2026",
        status: "PDF available",
        description: "Mathematical methods for physics notes available in PDF format.",
        url: "notes/mathematical-methods/differential-geometry.html",
        pdf: "notes/mathematical-methods/pdf/mathematical-methods-for-physics.pdf",
        pdfAvailable: true,
        readme: "Notes dedicated to mathematical methods for physics, available as a PDF document.",
        abstract: "Collect the mathematical methods for physics notes in a single document.",
        topics: ["Mathematical methods for physics"],
        prerequisites: "Specified in the PDF.",
        references: "Included in the PDF, if present.",
        documentStatus: "PDF available for download."
      }
    ]
  }
};
