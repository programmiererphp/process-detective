/**
 * Process Detective - Internationalization (DE, EN, RU)
 * Default UI: German (DE)
 * Author: Oleg Khutoryansky (Göttingen)
 */

import { SupportedLanguage } from '../types';

export const translations = {
  de: {
    appTitle: 'Process Detective',
    appSubtitle: 'B2B Process Mining & Durchlaufzeit-Analyse',
    portfolioBadge: 'Portfolio-Demo • Oleg Khutoryansky, Göttingen',
    githubRepo: 'GitHub Profil',
    
    // Header actions
    loadSampleRealistic: 'Realistisches Log laden (25 Fälle)',
    loadSampleQa: 'QA-Benchmark laden (2 Fälle, 8h)',
    downloadSampleCsv: 'Beispiel-CSV herunterladen',
    uploadCsv: 'Eigene CSV hochladen',
    dropCsvHere: 'CSV-Datei hier ablegen oder klicken (max. 2 MB / 10.000 Zeilen)',
    
    // Ingestion & Mapping
    mappingTitle: 'Spalten-Zuordnung & Validierung',
    mappingSubtitle: 'Erkannte Spalten überprüfen und Zuordnung für Case-ID, Aktivität und Zeitstempel bestätigen.',
    colCaseId: 'Fall-ID (Case ID)',
    colActivity: 'Aktivität / Schritt (Activity)',
    colTimestamp: 'Zeitstempel (ISO 8601)',
    colDepartment: 'Abteilung / Ressource (Optional)',
    selectColPlaceholder: '-- Spalte wählen --',
    noneOptional: '-- Keine (Optional) --',
    analyzeButton: 'Prozess analysieren',
    reanalyzeButton: 'Erneut analysieren',
    resetButton: 'Zurücksetzen',
    rowsPreview: 'Vorschau der ersten Zeilen:',
    detectedDelimiter: 'Erkanntes Trennzeichen:',
    totalRowsDetected: 'Zeilen insgesamt:',
    invalidRowsFound: 'Ungültige / abgelehnte Zeilen:',
    viewInvalidRows: 'Fehlerhafte Zeilen anzeigen',
    validRowsNote: 'Nur Zeilen mit gültiger Fall-ID, Aktivität und eindeutigem ISO-Datum werden analysiert.',
    dateStrictNotice: 'Strenge Datumsprüfung: Mehrdeutige Formate (z. B. 01/02/03) werden abgewiesen.',

    // KPIs
    kpiCases: 'Fälle (Cases)',
    kpiEvents: 'Ereignisse (Events)',
    kpiMeanLeadTime: '⌀ Durchlaufzeit (Mean)',
    kpiMedianLeadTime: 'Median Durchlaufzeit',
    kpiVariants: 'Prozessvarianten',
    kpiTopVariantCoverage: 'Abdeckung Top-Variante',
    kpiReworkRate: 'Nacharbeitsquote (Rework)',
    kpiMinMaxLeadTime: 'Min / Max Durchlaufzeit',
    hoursShort: 'Std.',
    daysShort: 'Tage',
    minutesShort: 'Min.',

    // Navigation Tabs
    tabGraph: 'Prozessgraph (DFG)',
    tabBottlenecks: 'Engpässe & Intervalle',
    tabVariants: 'Varianten-Analyse',
    tabCases: 'Fallübersicht',
    tabDiagnostics: 'Lokale Diagnose',
    tabAiAdvisor: 'KI-Prozessgutachten',

    // Graph Controls
    graphTitle: 'Directly-Follows Graph (DFG)',
    graphMetricLabel: 'Kanten-Beschriftung:',
    metricFrequency: 'Übergangs-Häufigkeit',
    metricMedianInterval: 'Median Zeitintervall',
    metricMeanInterval: '⌀ Zeitintervall (Mean)',
    filterVariantLabel: 'Nach Variante filtern:',
    allVariants: 'Alle Varianten anzeigen',
    edgeThresholdLabel: 'Mindesthäufigkeit Kanten:',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    zoomReset: 'Zurücksetzen',
    zoomFit: 'Einpassen',
    startNodeBadge: 'Start',
    endNodeBadge: 'Ende',
    eventsCount: 'Ereignisse',
    transitionsCount: 'Übergänge',
    
    // Explicit waiting time disclaimer (Strict requirement)
    elapsedIntervalDisclaimerTitle: 'Wichtiger methodischer Hinweis zu Durchlaufzeiten:',
    elapsedIntervalDisclaimer: 'Die an den Kanten angezeigten Werte stellen das verstrichene Zeitintervall (Elapsed Interval) zwischen aufeinanderfolgenden Ereignissen dar. In Event-Logs ohne expliziten Lebenszyklus (Start/Complete) kann nicht mathematisch bewiesen werden, ob diese Zeit reine Wartezeit (Liegezeit) oder aktive Bearbeitungszeit war.',

    // Bottlenecks
    bottlenecksTitle: 'Rangliste der längsten verstrichenen Zeitintervalle',
    bottlenecksSubtitle: 'Schritte mit den höchsten medianen Übergangszeiten und hohem Fallvolumen.',
    rankCol: 'Rang',
    transitionCol: 'Übergang (A → B)',
    countCol: 'Häufigkeit',
    casesCol: 'Betroffene Fälle',
    medianIntervalCol: 'Median-Intervall',
    meanIntervalCol: '⌀ Intervall',
    impactCol: 'Kumulierter Zeitaufwand',
    crossDeptCol: 'Abteilungswechsel',
    yes: 'Ja',
    no: 'Nein',

    // Variants
    variantsTitle: 'Prozessvarianten-Verzeichnis',
    variantsSubtitle: 'Verteilung der sequenziellen Pfade durch den Geschäftsprozess.',
    variantCol: 'Variante',
    sequenceCol: 'Ablaufsequenz',
    shareCol: 'Anteil',
    isolateInGraph: 'Im Graphen hervorheben',

    // Case Details
    casesTitle: 'Einzelfall-Protokoll & Zeitleisten',
    casesSubtitle: 'Detaillierte Analyse aller analysierten Vorgänge und ihrer Einzelschritte.',
    searchCasePlaceholder: 'Fall-ID suchen...',
    caseIdCol: 'Fall-ID',
    startTimeCol: 'Startzeit',
    endTimeCol: 'Endzeit',
    durationCol: 'Gesamtdauer',
    eventCountCol: 'Schritte',
    reworkCol: 'Nacharbeit / Schleifen',
    hasReworkBadge: 'Nacharbeit',
    normalBadge: 'Linear',
    timelineTitle: 'Chronologische Schritt-Abfolge für Fall:',
    elapsedSincePrev: 'Intervall seit vorherigem Schritt:',
    firstStep: 'Initialer Schritt',

    // Local Diagnostics
    localDiagnosticsTitle: 'Lokale regelbasierte Diagnose (Deterministisch)',
    localDiagnosticsSubtitle: 'Automatisch berechnete Fakten und Prozessmuster – 100% lokal im Browser ohne externe API.',
    ruleBottleneckTitle: 'Hauptengpass im Ablauf identifiziert',
    ruleBottleneckDesc: 'Der Übergang von „{source}“ zu „{target}“ weist ein Median-Intervall von {medianHours} Std. auf ({share}% der medianen Gesamtdauer).',
    ruleBottleneckRec: 'Prüfen Sie, ob an dieser Schnittstelle Übergabehürden, Medienbrüche oder Freigabestaus vorliegen.',
    
    ruleReworkTitle: 'Nacharbeitsschleifen & Mehrfachprüfungen erkannt',
    ruleReworkDesc: 'In {casesCount} von {totalCases} Fällen ({percentage}%) traten wiederholte Aktivitäten auf (z. B. {activities}).',
    ruleReworkRec: 'Wiederholte Genehmigungen oder Korrekturschleifen deuten auf unklare Prüfkriterien oder mangelhafte Datenqualität im Vorfeld hin.',

    ruleStandardizationTitle: 'Standardisierungsgrad des Prozesses',
    ruleStandardizationDesc: 'Die häufigste Variante deckt {topShare}% aller Fälle ab. Insgesamt existieren {variantCount} unterschiedliche Pfade bei {totalCases} Fällen.',
    ruleStandardizationRec: 'Bei hohem Variantenreichtum empfiehlt sich eine Standardisierung der Ausnahmepfade zur Reduktion von Durchlaufzeiten.',

    ruleFastestSlowestTitle: 'Spannweite der Durchlaufzeiten',
    ruleFastestSlowestDesc: 'Kürzester Fall: {minHours} Std. | Längster Fall: {maxHours} Std. (Verhältnis 1:{ratio}).',
    ruleFastestSlowestRec: 'Extrem abweichende Langläufer sollten auf Sonderfälle, Rückfragen oder Blockaden hin auditiert werden.',

    // Gemini AI Advisor
    aiAdvisorTitle: 'KI-Prozessgutachten (Gemini)',
    aiAdvisorSubtitle: 'Serverseitige Interpretation aggregierter Prozesskennzahlen über das Gemini-Modell.',
    aiPrivacyNotice: 'Übertragen werden Kennzahlen und Aktivitätsbezeichnungen, keine Fall-IDs oder vollständigen CSV-Zeilen. Vertrauliche Bezeichnungen vor dem Aufruf prüfen.',
    aiOptInLabel: 'Live-KI-Analyse ausdrücklich aktivieren (Opt-In)',
    aiTriggerButton: 'Gutachten anfordern',
    aiLoading: 'Analysiere aggregierte Prozessstatistiken...',
    aiBudgetTitle: 'Budget- & Kostensicherheitsstatus',
    aiZeroCostModeNotice: 'Die lokale Analyse ist kostenlos. Gemini wird nur nach Aktivierung aufgerufen. Reserven gelten pro Serverinstanz; Neustarts und mehrere Instanzen benötigen zusätzlich Provider-Kontingente.',
    aiBudgetCapNotice: 'Pro Aufruf USD 0,01 · Sitzung USD 0,05 / 5 Aufrufe · KI-Funktion pro Instanz USD 0,05.',
    aiCallsRemaining: 'Verbleibende Aufrufe in dieser Sitzung:',
    aiSessionSpend: 'Geschätztes Budget-Kontingent reserviert:',
    aiSummaryTitle: 'Management-Zusammenfassung',
    aiFindingsTitle: 'Wesentliche Prozessbeobachtungen',
    aiRecsTitle: 'Handlungsempfehlungen zur Optimierung',
    aiLimitationsTitle: 'Methodische Limitationen & Annahmen',
    aiDebugLogBtn: 'Debug-Log einsehen (ohne Geheimnisse)',
    aiDebugLogTitle: 'Technisches Übertragungsprotokoll',
    copyDebugLog: 'Protokoll kopieren',
    copied: 'Kopiert!',

    // Exports
    exportTitle: 'Berichte & Daten exportieren',
    exportHtml: 'HTML-Analysebericht herunterladen',
    exportJson: 'Vollständiges JSON herunterladen',
    exportCsv: 'Fall-Metriken als CSV (bereinigt)',
    exportHtmlSuccess: 'HTML-Bericht erfolgreich generiert.',
    exportCsvSuccess: 'CSV-Export erfolgreich generiert.',
    exportJsonSuccess: 'JSON-Export erfolgreich generiert.',

    // Errors & Validations
    errFileTooLarge: 'Die Datei überschreitet die Maximalgröße von 2 MB.',
    errTooManyRows: 'Die Datei überschreitet das Limit von 10.000 Zeilen.',
    errEmptyFile: 'Die hochgeladene Datei enthält keine Daten.',
    errMissingColumns: 'Pflichtspalten (Fall-ID, Aktivität, Zeitstempel) konnten nicht automatisch zugeordnet werden. Bitte manuell auswählen.',
    errNoValidCases: 'Es konnten keine gültigen Fälle mit mindestens einem gültigen Ereignis gefunden werden.',
    errAiFailed: 'Anfrage an den KI-Dienst fehlgeschlagen:',
    retryButton: 'Erneut versuchen',

    // Footer
    footerDisclaimer: 'Eigenständige Portfolio-Demonstration mit synthetischen Daten • Entwickelt von Oleg Khutoryansky, Göttingen',
    footerRepoLink: 'Öffentliches GitHub-Repository',
    footerNoLegalContactNotice: 'Eigene Software-Arbeitsprobe.',
  },

  en: {
    appTitle: 'Process Detective',
    appSubtitle: 'B2B Process Mining & Lead-Time Analytics',
    portfolioBadge: 'Portfolio Demo • Oleg Khutoryansky, Göttingen',
    githubRepo: 'GitHub Profile',
    
    // Header actions
    loadSampleRealistic: 'Load Realistic Log (25 cases)',
    loadSampleQa: 'Load QA Benchmark (2 cases, 8h)',
    downloadSampleCsv: 'Download Sample CSV',
    uploadCsv: 'Upload Your CSV',
    dropCsvHere: 'Drop CSV file here or click (max 2 MB / 10,000 rows)',
    
    // Ingestion & Mapping
    mappingTitle: 'Column Mapping & Validation',
    mappingSubtitle: 'Review detected columns and confirm mapping for Case ID, Activity, and Timestamp.',
    colCaseId: 'Case ID',
    colActivity: 'Activity / Step',
    colTimestamp: 'Timestamp (ISO 8601)',
    colDepartment: 'Department / Resource (Optional)',
    selectColPlaceholder: '-- Select column --',
    noneOptional: '-- None (Optional) --',
    analyzeButton: 'Analyze Process',
    reanalyzeButton: 'Re-Analyze',
    resetButton: 'Reset',
    rowsPreview: 'First rows preview:',
    detectedDelimiter: 'Detected delimiter:',
    totalRowsDetected: 'Total rows:',
    invalidRowsFound: 'Invalid / rejected rows:',
    viewInvalidRows: 'View invalid rows',
    validRowsNote: 'Only rows with valid Case ID, Activity, and unambiguous ISO date will be analyzed.',
    dateStrictNotice: 'Strict date validation: Ambiguous dates (e.g. 01/02/03) are rejected with line diagnostics.',

    // KPIs
    kpiCases: 'Cases',
    kpiEvents: 'Events',
    kpiMeanLeadTime: 'Mean Lead Time',
    kpiMedianLeadTime: 'Median Lead Time',
    kpiVariants: 'Process Variants',
    kpiTopVariantCoverage: 'Top Variant Coverage',
    kpiReworkRate: 'Rework Rate',
    kpiMinMaxLeadTime: 'Min / Max Duration',
    hoursShort: 'hrs',
    daysShort: 'days',
    minutesShort: 'min',

    // Navigation Tabs
    tabGraph: 'Process Graph (DFG)',
    tabBottlenecks: 'Bottlenecks & Intervals',
    tabVariants: 'Variant Analysis',
    tabCases: 'Case Overview',
    tabDiagnostics: 'Local Diagnostics',
    tabAiAdvisor: 'AI Process Advisor',

    // Graph Controls
    graphTitle: 'Directly-Follows Graph (DFG)',
    graphMetricLabel: 'Edge Metric:',
    metricFrequency: 'Transition Frequency',
    metricMedianInterval: 'Median Interval',
    metricMeanInterval: 'Mean Interval',
    filterVariantLabel: 'Filter by Variant:',
    allVariants: 'Show all variants',
    edgeThresholdLabel: 'Edge Threshold:',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    zoomReset: 'Reset Zoom',
    zoomFit: 'Fit to View',
    startNodeBadge: 'Start',
    endNodeBadge: 'End',
    eventsCount: 'Events',
    transitionsCount: 'Transitions',
    
    // Explicit waiting time disclaimer
    elapsedIntervalDisclaimerTitle: 'Important Methodological Note on Lead Times:',
    elapsedIntervalDisclaimer: 'Values shown on graph edges represent the elapsed time interval between consecutive events. Event logs without an explicit lifecycle (Start/Complete) cannot mathematically differentiate active working time from passive waiting time.',

    // Bottlenecks
    bottlenecksTitle: 'Ranking of Longest Elapsed Time Intervals',
    bottlenecksSubtitle: 'Transitions with highest median elapsed times and significant case volumes.',
    rankCol: 'Rank',
    transitionCol: 'Transition (A → B)',
    countCol: 'Count',
    casesCol: 'Affected Cases',
    medianIntervalCol: 'Median Interval',
    meanIntervalCol: 'Mean Interval',
    impactCol: 'Total Elapsed Time',
    crossDeptCol: 'Cross-Department',
    yes: 'Yes',
    no: 'No',

    // Variants
    variantsTitle: 'Process Variants Catalog',
    variantsSubtitle: 'Distribution of sequential paths through the business process.',
    variantCol: 'Variant',
    sequenceCol: 'Activity Sequence',
    shareCol: 'Share',
    isolateInGraph: 'Highlight in graph',

    // Case Details
    casesTitle: 'Case Registry & Timelines',
    casesSubtitle: 'Detailed inspection of all individual process instances.',
    searchCasePlaceholder: 'Search Case ID...',
    caseIdCol: 'Case ID',
    startTimeCol: 'Start Time',
    endTimeCol: 'End Time',
    durationCol: 'Duration',
    eventCountCol: 'Events',
    reworkCol: 'Rework / Loops',
    hasReworkBadge: 'Rework',
    normalBadge: 'Linear',
    timelineTitle: 'Chronological timeline for case:',
    elapsedSincePrev: 'Interval since previous step:',
    firstStep: 'Initial step',

    // Local Diagnostics
    localDiagnosticsTitle: 'Local Rule-Based Diagnostics (Deterministic)',
    localDiagnosticsSubtitle: 'Computed facts and process anomalies – 100% locally in browser without external APIs.',
    ruleBottleneckTitle: 'Primary process bottleneck identified',
    ruleBottleneckDesc: 'The transition from "{source}" to "{target}" exhibits a median interval of {medianHours} hrs ({share}% of median overall duration).',
    ruleBottleneckRec: 'Investigate potential approval queues, handover friction, or system batch delays at this interface.',

    ruleReworkTitle: 'Rework loops & repeated steps detected',
    ruleReworkDesc: 'In {casesCount} of {totalCases} cases ({percentage}%), repeated activities occurred (e.g. {activities}).',
    ruleReworkRec: 'Multiple approval iterations or revision steps often indicate ambiguous validation rules or incomplete input data.',

    ruleStandardizationTitle: 'Process Standardization Rate',
    ruleStandardizationDesc: 'The most frequent variant accounts for {topShare}% of all cases. In total, {variantCount} distinct paths exist across {totalCases} cases.',
    ruleStandardizationRec: 'High process fragmentation suggests standardizing exception workflows to reduce overall cycle time.',

    ruleFastestSlowestTitle: 'Lead-Time Dispersion',
    ruleFastestSlowestDesc: 'Fastest case: {minHours} hrs | Slowest case: {maxHours} hrs (Ratio 1:{ratio}).',
    ruleFastestSlowestRec: 'Audit severe outliers to identify chronic escalations or stalled approval chains.',

    // Gemini AI Advisor
    aiAdvisorTitle: 'AI Process Mining Advisory (Gemini)',
    aiAdvisorSubtitle: 'Server-side evaluation of aggregated process metrics powered by Gemini.',
    aiPrivacyNotice: 'Only metrics and activity labels are sent, not case IDs or full CSV rows. Check labels before transmission.',
    aiOptInLabel: 'Explicitly enable Live AI Analysis (Opt-In)',
    aiTriggerButton: 'Request AI Advisory',
    aiLoading: 'Synthesizing aggregate process metrics...',
    aiBudgetTitle: 'Budget & Cost Protection Status',
    aiZeroCostModeNotice: 'Local analysis is free. Gemini runs only after activation. Reserves apply per server instance; restarts and multiple instances require provider quotas.',
    aiBudgetCapNotice: 'Per call USD 0.01 · session USD 0.05 / 5 calls · feature per instance USD 0.05.',
    aiCallsRemaining: 'Calls remaining in this session:',
    aiSessionSpend: 'Budget allocated for session:',
    aiSummaryTitle: 'Executive Summary',
    aiFindingsTitle: 'Key Process Findings',
    aiRecsTitle: 'Actionable Optimization Recommendations',
    aiLimitationsTitle: 'Methodological Limitations & Caveats',
    aiDebugLogBtn: 'View Debug Protocol (Zero Secrets)',
    aiDebugLogTitle: 'Technical Request Protocol',
    copyDebugLog: 'Copy Log',
    copied: 'Copied!',

    // Exports
    exportTitle: 'Export Reports & Data',
    exportHtml: 'Download HTML Analysis Report',
    exportJson: 'Download Complete JSON',
    exportCsv: 'Export Case Metrics CSV (Sanitized)',
    exportHtmlSuccess: 'HTML report downloaded successfully.',
    exportCsvSuccess: 'CSV file downloaded successfully.',
    exportJsonSuccess: 'JSON export downloaded successfully.',

    // Errors & Validations
    errFileTooLarge: 'File exceeds maximum allowed size of 2 MB.',
    errTooManyRows: 'File exceeds maximum allowed row limit of 10,000 rows.',
    errEmptyFile: 'Uploaded file contains no data.',
    errMissingColumns: 'Required columns (Case ID, Activity, Timestamp) could not be mapped. Please map manually.',
    errNoValidCases: 'No valid cases with at least one event could be extracted.',
    errAiFailed: 'Request to AI service failed:',
    retryButton: 'Retry',

    // Footer
    footerDisclaimer: 'Autonomous portfolio demonstration with synthetic data • Developed by Oleg Khutoryansky, Göttingen',
    footerRepoLink: 'Public GitHub Repository',
    footerNoLegalContactNotice: 'Independent software portfolio project.',
  },

  ru: {
    appTitle: 'Process Detective',
    appSubtitle: 'B2B Process Mining и анализ длительности процессов',
    portfolioBadge: 'Демонстрация портфолио • Олег Хуторянский, Гёттинген',
    githubRepo: 'Профиль GitHub',
    
    // Header actions
    loadSampleRealistic: 'Загрузить лог заказов (25 кейсов)',
    loadSampleQa: 'Загрузить эталон QA (2 кейса, 8ч)',
    downloadSampleCsv: 'Скачать пример CSV',
    uploadCsv: 'Загрузить свой CSV',
    dropCsvHere: 'Перетащите CSV-файл сюда или нажмите (макс. 2 МБ / 10 000 строк)',
    
    // Ingestion & Mapping
    mappingTitle: 'Сопоставление колонок и валидация',
    mappingSubtitle: 'Проверьте распознанные колонки для Case ID, активности и метки времени.',
    colCaseId: 'Идентификатор процесса (Case ID)',
    colActivity: 'Действие / Шаг (Activity)',
    colTimestamp: 'Временная метка (ISO 8601)',
    colDepartment: 'Отдел / Ресурс (Опционально)',
    selectColPlaceholder: '-- Выберите колонку --',
    noneOptional: '-- Нет (Опционально) --',
    analyzeButton: 'Анализировать процесс',
    reanalyzeButton: 'Пересчитать',
    resetButton: 'Сброс',
    rowsPreview: 'Предпросмотр первых строк:',
    detectedDelimiter: 'Обнаруженный разделитель:',
    totalRowsDetected: 'Всего строк:',
    invalidRowsFound: 'Некорректные / отклонённые строки:',
    viewInvalidRows: 'Показать ошибочные строки',
    validRowsNote: 'Анализируются только строки с валидным Case ID, действием и датой ISO.',
    dateStrictNotice: 'Строгая проверка дат: неоднозначные форматы (напр. 01/02/03) отклоняются.',

    // KPIs
    kpiCases: 'Случаи (Кейсы)',
    kpiEvents: 'События (Events)',
    kpiMeanLeadTime: 'Среднее время (Mean)',
    kpiMedianLeadTime: 'Медианное время',
    kpiVariants: 'Варианты процесса',
    kpiTopVariantCoverage: 'Доля топ-варианта',
    kpiReworkRate: 'Доля повторов (Rework)',
    kpiMinMaxLeadTime: 'Мин / Макс длительность',
    hoursShort: 'ч.',
    daysShort: 'дн.',
    minutesShort: 'мин.',

    // Navigation Tabs
    tabGraph: 'Граф процесса (DFG)',
    tabBottlenecks: 'Узкие места и интервалы',
    tabVariants: 'Анализ вариантов',
    tabCases: 'Реестр кейсов',
    tabDiagnostics: 'Локальная диагностика',
    tabAiAdvisor: 'ИИ-экспертиза (Gemini)',

    // Graph Controls
    graphTitle: 'Граф прямых переходов (Directly-Follows Graph)',
    graphMetricLabel: 'Метрика на переходах:',
    metricFrequency: 'Частота переходов',
    metricMedianInterval: 'Медианный интервал',
    metricMeanInterval: 'Средний интервал',
    filterVariantLabel: 'Фильтр по варианту:',
    allVariants: 'Все варианты процесса',
    edgeThresholdLabel: 'Порог частоты ребер:',
    zoomIn: 'Увеличить',
    zoomOut: 'Уменьшить',
    zoomReset: 'Сбросить зум',
    zoomFit: 'По размеру',
    startNodeBadge: 'Старт',
    endNodeBadge: 'Финиш',
    eventsCount: 'Событий',
    transitionsCount: 'Переходов',
    
    // Explicit waiting time disclaimer
    elapsedIntervalDisclaimerTitle: 'Важное методологическое примечание о времени выполнения:',
    elapsedIntervalDisclaimer: 'Значения на ребрах графа показывают прошедший интервал времени между последовательными событиями. Без явного жизненного цикла (Start/Complete) математически невозможно отделить рабочее время от времени ожидания в очереди.',

    // Bottlenecks
    bottlenecksTitle: 'Рейтинг самых долгих интервалов процесса',
    bottlenecksSubtitle: 'Переходы с наибольшим медианным временем прохождения и большим объемом.',
    rankCol: 'Ранг',
    transitionCol: 'Переход (A → B)',
    countCol: 'Количество',
    casesCol: 'Кейсов затронуто',
    medianIntervalCol: 'Медианный интервал',
    meanIntervalCol: 'Средний интервал',
    impactCol: 'Суммарные затраты времени',
    crossDeptCol: 'Смена отдела',
    yes: 'Да',
    no: 'Нет',

    // Variants
    variantsTitle: 'Каталог вариантов процесса',
    variantsSubtitle: 'Распределение уникальных путей выполнения бизнес-процесса.',
    variantCol: 'Вариант',
    sequenceCol: 'Последовательность шагов',
    shareCol: 'Доля',
    isolateInGraph: 'Выделить на графе',

    // Case Details
    casesTitle: 'Журнал кейсов и таймлайны',
    casesSubtitle: 'Детальный разбор каждого отдельного процесса и его этапов.',
    searchCasePlaceholder: 'Поиск по Case ID...',
    caseIdCol: 'Case ID',
    startTimeCol: 'Начало',
    endTimeCol: 'Завершение',
    durationCol: 'Длительность',
    eventCountCol: 'Событий',
    reworkCol: 'Повторы (Rework)',
    hasReworkBadge: 'Есть повторы',
    normalBadge: 'Прямой',
    timelineTitle: 'Хронологическая лента событий для кейса:',
    elapsedSincePrev: 'Интервал с предыдущего шага:',
    firstStep: 'Начальный шаг',

    // Local Diagnostics
    localDiagnosticsTitle: 'Локальная детерминированная диагностика',
    localDiagnosticsSubtitle: 'Расчетные факты и аномалии — 100% локально в браузере без внешних API.',
    ruleBottleneckTitle: 'Обнаружено ключевое узкое место процесса',
    ruleBottleneckDesc: 'Переход от «{source}» к «{target}» имеет медианный интервал {medianHours} ч. ({share}% от общей медианной длительности).',
    ruleBottleneckRec: 'Проверьте очереди на согласование, ручные задержки или задержки синхронизации систем.',

    ruleReworkTitle: 'Обнаружены петли повторной обработки (Rework)',
    ruleReworkDesc: 'В {casesCount} из {totalCases} кейсов ({percentage}%) зафиксированы повторяющиеся шаги (напр. {activities}).',
    ruleReworkRec: 'Повторные согласования и доработки указывают на нечеткие критерии валидации или ошибки на ранних этапах.',

    ruleStandardizationTitle: 'Степень стандартизации процесса',
    ruleStandardizationDesc: 'Самый частый вариант покрывает {topShare}% всех случаев. Всего зафиксировано {variantCount} уникальных путей.',
    ruleStandardizationRec: 'Высокая вариативность увеличивает риски и замедляет выполнение — рекомендуется стандартизировать типовые маршруты.',

    ruleFastestSlowestTitle: 'Разброс длительности выполнения',
    ruleFastestSlowestDesc: 'Самый быстрый кейс: {minHours} ч. | Самый долгий: {maxHours} ч. (Соотношение 1:{ratio}).',
    ruleFastestSlowestRec: 'Рекомендуется аудит затянувшихся случаев на предмет блокировок и эскалаций.',

    // Gemini AI Advisor
    aiAdvisorTitle: 'ИИ-экспертиза процесса (Gemini)',
    aiAdvisorSubtitle: 'Серверная интерпретация агрегированных показателей с помощью модели Gemini.',
    aiPrivacyNotice: 'Передаются показатели и названия действий, без идентификаторов дел и строк CSV. Проверьте конфиденциальные названия.',
    aiOptInLabel: 'Явно включить онлайн-анализ ИИ (Opt-In)',
    aiTriggerButton: 'Запросить заключение ИИ',
    aiLoading: 'Анализ агрегированных метрик процесса...',
    aiBudgetTitle: 'Статус бюджета и защита от расходов',
    aiZeroCostModeNotice: 'Локальный анализ бесплатен. Gemini вызывается только после активации. Лимиты действуют на экземпляр сервера; для нескольких экземпляров нужны квоты провайдера.',
    aiBudgetCapNotice: 'Запрос USD 0,01 · сессия USD 0,05 / 5 запросов · функция на экземпляр USD 0,05.',
    aiCallsRemaining: 'Осталось запросов в этой сессии:',
    aiSessionSpend: 'Выделено бюджета на сессию:',
    aiSummaryTitle: 'Резюме для руководства',
    aiFindingsTitle: 'Ключевые выводы по процессу',
    aiRecsTitle: 'Рекомендации по оптимизации',
    aiLimitationsTitle: 'Методологические ограничения',
    aiDebugLogBtn: 'Открыть лог запроса (без секретов)',
    aiDebugLogTitle: 'Технический протокол запроса',
    copyDebugLog: 'Копировать лог',
    copied: 'Скопировано!',

    // Exports
    exportTitle: 'Экспорт отчетов и данных',
    exportHtml: 'Скачать автономный HTML-отчет',
    exportJson: 'Скачать полный JSON',
    exportCsv: 'Экспорт метрик кейсов в CSV (безопасно)',
    exportHtmlSuccess: 'HTML-отчет успешно сгенерирован.',
    exportCsvSuccess: 'CSV-файл успешно сгенерирован.',
    exportJsonSuccess: 'JSON-файл успешно сгенерирован.',

    // Errors & Validations
    errFileTooLarge: 'Файл превышает допустимый размер 2 МБ.',
    errTooManyRows: 'Файл превышает допустимый лимит в 10 000 строк.',
    errEmptyFile: 'Загруженный файл не содержит данных.',
    errMissingColumns: 'Не удалось определить обязательные колонки (Case ID, Activity, Timestamp). Выберите их вручную.',
    errNoValidCases: 'Не найдено ни одного валидного кейса с событиями.',
    errAiFailed: 'Сбой при обращении к сервису ИИ:',
    retryButton: 'Повторить',

    // Footer
    footerDisclaimer: 'Автономная демонстрация портфолио с синтетическими данными • Разработчик: Олег Хуторянский, Гёттинген',
    footerRepoLink: 'Публичный репозиторий GitHub',
    footerNoLegalContactNotice: 'Собственный демонстрационный программный проект.',
  }
};

export function getTranslation(lang: SupportedLanguage) {
  return translations[lang] || translations.de;
}
