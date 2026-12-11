const format = (n, digits=1) => new Intl.NumberFormat("ru-RU",{maximumFractionDigits:digits}).format(n);
function reportTableSeries(headings, rows) {
  if (headings.length !== 2 || !rows.length) return null;
  const bars = rows.map(([label, value]) => {
    const number = String(value ?? "").trim().replace(/[\u00a0\u202f ]/g, "").replace(",", ".");
    return [label, /^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(number) ? Number(number) : NaN];
  });
  if (bars.some(([label, value]) => !String(label ?? "").trim() || !Number.isFinite(value))) return null;
  return { bars, unit: headings[1].match(/,\s*(млн ₽|тыс\. ₽|₽|%|п\. п\.)$/iu)?.[0].replace(/^,\s*/, " ") ?? "" };
}
const money = n => format(n)+" млн ₽";
const period = "III квартал 2026";
const groups = [{id:"finance",name:"Финансы"},{id:"tax",name:"Налоги"},{id:"partners",name:"Контрагенты"}];
const demoReport = { id: "quarter-review", name: "Финансовая сводка группы «Вектор»", type: "typical", group: "finance", period: "II–III кварталы 2026", answer: 0 };
const starter = [
  demoReport,
  {id:"revenue",name:"Выручка группы",type:"typical",group:"finance",period:"II–III кварталы 2026",answer:2},
  {id:"taxes",name:"Налоги и платежи",type:"typical",group:"tax",period,answer:0},
  {id:"receivables",name:"Долги покупателей",type:"typical",group:"partners",period,answer:4},
  {id:"penalty",name:"Пени по компаниям",type:"typical",group:"tax",period,answer:3},
  {id:"saved-example",name:"Выручка Вектор-Торг",type:"saved",group:"finance",period:"II–III кварталы 2026",answer:2,scope:"trade"}
];
const questions = [
  "Почему в III квартале не хватило денег на уплату налогов, хотя выручка выросла?",
  "У какой компании сильнее всего выросла налоговая нагрузка?",
  "Сравни выручку группы за II и III кварталы",
  "Сколько заплатили пеней и из-за чего?",
  "Есть ли общий значимый контрагент?"
];
const reportNames = ["Просрочка по налогам","Налоговая нагрузка","Сравнение выручки","Пени по компаниям","Зависимость от контрагента"];
const companies = [
  ["Вектор-Пром",820,860,845,140,155,70,112,112,0],
  ["Вектор-Торг",610,825,590,95,330,60,74,41,1.9],
  ["Вектор-Логистик",230,245,238,40,47,25,27,27,0],
  ["Вектор-Сервис",85,88,86,12,14,8,9,9,0],
  ["Вектор-Строй",390,405,330,120,195,42,46,30,.8],
  ["Вектор-Агро",160,115,110,30,35,21,14,14,0]
];
const sum = (rows, index) => rows.reduce((total,row) => total+row[index],0);
const full = companies.slice(0,-1);
const late = companies.filter(row => row[7]>row[8]);
const agro = "У Вектор-Агро за III квартал есть данные только за июль и август.";
const logistics = "На дату исходной сводки данным Вектор-Логистик было 12 дней. Они учтены как последний доступный срез.";
const meridianShare = .65;
const meridianDebt = money(companies[1][5] * meridianShare);
const meridianTerms = "С июля «Вектор-Торг» увеличил отсрочку оплаты для «Меридиана» с 30 до 90 дней.";
const nextSteps = [
  {
    action: "Погасите подтверждённый налоговый долг",
    detail: "Поручите бухгалтерии сегодня проверить единые налоговые счета (ЕНС) «Вектор-Торг» и «Вектор-Строй». По сводке они просрочили 33 и 16 млн ₽. Если долг остался, поручите казначейству направить свободные деньги на его погашение и перенести некритичные платежи, если средств не хватает.",
  },
  {
    action: "Зарезервируйте деньги под ближайшие платежи по отсрочкам",
    detail: "Поручите главбуху «Вектор-Пром» дать казначейству суммы и даты оставшихся платежей по налоговым отсрочкам, если они есть. Отложите нужную сумму к каждому сроку. Разовый платёж в 38 млн ₽ уже погашен.",
  },
  {
    action: "Добейтесь оплаты от крупнейших покупателей «Вектор-Торг»",
    detail: "Поручите отделу продаж связаться с покупателями с наибольшим долгом и получить конкретные даты оплаты, а по крупным счетам договориться о частичном платеже. У «Вектор-Торг» выручка выросла с 610 до 825 млн ₽, а долг покупателей — с 95 до 330 млн ₽.",
  },
  {
    action: "Закройте недоимку по платежам, по которым начислены пени",
    detail: "Поручите бухгалтерии «Вектор-Торг» и «Вектор-Строй» запросить детализацию пеней по ЕНС. Если недоимка подтверждена и ещё числится, оплатите её. Если деньги перечисляли вовремя, направьте в налоговую платёжные документы на сверку начисления.",
  },
  {
    action: "Договоритесь с «Меридианом» о частичной оплате до новых крупных отгрузок",
    detail: "Поручите «Вектор-Торг» согласовать с покупателем платёж по долгу в 214,5 млн ₽. Вместе с «Вектор-Строй» установите общий лимит задолженности. Если согласовать платёж не удастся, предложите предоплату для новых заказов сверх лимита.",
  },
];
const followUpSteps = {
  "0:verify": {
    action: "Выясните, почему деньги не дошли в срок",
    detail: "Поручите казначейству поднять выписки за дни уплаты. Если денег не хватало, назначьте источник покрытия следующего платежа. Если деньги были, проверьте с бухгалтерией, когда поручение ушло в банк и как платёж отразился на ЕНС.",
  },
  "4:terms": {
    action: "Предложите «Меридиану» сократить отсрочку по новым заказам",
    detail: "Поручите коммерческому директору предложить поэтапную оплату для новых заказов «Вектор-Торг». Подключите «Вектор-Строй» к переговорам после проверки его условий с тем же заказчиком.",
  },
};

function nextStepContent(nextStep) {
  return typeof nextStep === "string" ? { detail: nextStep } : nextStep;
}

const nextStepQuestions = [
  "Что сделать, чтобы закрыть налоговую просрочку?",
  "Как подготовиться к следующему крупному налоговому платежу?",
  "Как ускорить оплату от покупателей?",
  "Как остановить дальнейшее начисление пеней?",
  "Как снизить зависимость от «Меридиана»?",
];

function nextStepQuestion(topic) {
  return nextStepQuestions[topic] ?? "Что необходимо сделать?";
}
function baseAnswerData(index, scope) {
  if(index===0){
    const due=sum(companies,7), paid=sum(companies,8);
    return {title:money(due-paid)+" не уплачено в срок",text:"Вся выявленная просрочка приходится на Вектор-Торг и Вектор-Строй. У обеих выросла выручка, но поступления за квартал были ниже выручки, а долг покупателей вырос. У Вектор-Торг возможный фактор — отсрочка Меридиану с 30 до 90 дней.",stats:[["К уплате",money(due)],["Уплачено в срок",money(paid)]],bars:late.map(r=>[r[0],r[7]-r[8]]),unit:" млн ₽",headings:["Компания","Налоги − уплачено вовремя","Выручка II → III","Поступления III","Долг покупателей II → III"],rows:late.map(r=>[r[0],r[7]+" − "+r[8]+" = "+(r[7]-r[8]),r[1]+" → "+r[2],r[3],r[4]+" → "+r[5]]),detail:"Таблица в млн ₽. Причины можно подтвердить по датам поступлений и остаткам денег на даты платежей. Условия оплаты Меридиана по Вектор-Строй не указаны. Вектор-Пром уплатил все 112 млн ₽ вовремя, включая плановый платёж 38 млн ₽."};
  }
  if(index===1){
    const rates=full.map(r=>[r[0],100*r[6]/r[1],100*r[7]/r[2]]).sort((a,b)=>(b[2]-b[1])-(a[2]-a[1]));
    return {title:"Вектор-Пром: +"+format(rates[0][2]-rates[0][1])+" п. п.",text:"Налоговая нагрузка выросла с "+format(rates[0][1])+"% до "+format(rates[0][2])+"%. В III квартал входит разовый плановый платёж 38 млн ₽. Без этого платежа показатель для сравнения составляет 8,6%.",stats:[["II квартал",format(rates[0][1])+"%"],["III квартал",format(rates[0][2])+"%"]],bars:rates.map(r=>[r[0],r[2]-r[1]]),unit:" п. п.",headings:["Компания","II квартал","III квартал","Изменение"],rows:rates.map(r=>[r[0],format(r[1])+"%",format(r[2])+"%",format(r[2]-r[1])+" п. п."]),detail:"Налоговая нагрузка = налоги к уплате ÷ выручка. Изменение — разница процентов, в процентных пунктах." + " " + agro + " Компания исключена из сравнения."};
  }
  if(index===2){
    const selected=scope==="trade"?[companies[1]]:full;
    const before=sum(selected,1), after=sum(selected,2);
    return {title:"Выручка выросла на "+format((after-before)/before*100)+"%",text:scope==="trade"?"Срез: только Вектор-Торг.":"Сравнение по пяти компаниям с данными за оба полных квартала.",stats:[["II квартал",money(before)],["III квартал",money(after)],["Рост",money(after-before)]],bars:[["II квартал",before],["III квартал",after]],unit:" млн ₽",headings:["Компания","II квартал, млн ₽","III квартал, млн ₽"],rows:selected.map(r=>r.slice(0,3)),detail:"Рост = (выручка III квартала − выручка II квартала) ÷ выручка II квартала × 100%."+(!scope?" Суммы по всем доступным строкам: 2 295 и 2 538 млн ₽. Охват периодов различается.":""),note:scope?"":agro+" "+logistics};
  }
  if(index===3){
    return {title:money(sum(companies,9))+" пеней",text:"По доступным данным пени есть у Вектор-Торг и Вектор-Строй. У этих же компаний есть налоги, которые не уплатили в срок.",stats:late.map(r=>[r[0],money(r[9])]),bars:late.map(r=>[r[0],r[9]]),unit:" млн ₽",headings:["Компания","Пени, млн ₽","Не уплачено в срок, млн ₽"],rows:late.map(r=>[r[0],format(r[9]),r[7]-r[8]]),detail:"Даты и разбивка по налоговым платежам для проверки конкретных начислений отсутствуют."};
  }
  return {title:"Меридиан связан с двумя компаниями",text:"ООО «Меридиан» — основной заказчик Вектор-Строй. На него также приходится 65% долга покупателей перед Вектор-Торг на 30 сентября.",stats:[["Доля в долге покупателей Вектор-Торг","65%"],["Долг Меридиана перед Вектор-Торг",meridianDebt]],headings:["Компания","Связь с Меридианом","Подтверждение"],rows:[["Вектор-Торг","Крупный покупатель","330 × 65% = " + meridianDebt],["Вектор-Строй","Основной заказчик","Доля в заказах не указана"]],detail:"Источник: дополнительные сведения тестового задания о компаниях Вектор-Торг и Вектор-Строй. " + meridianTerms};
}

const reportFollowUps = [
  [
    { value: "breakdown", label: "Показать просрочку по компаниям", pattern: /разбивк|по компаниям|кто.*просроч|из чего.*49/i },
    { value: "verify", label: "Уточнить, как проверить причину", pattern: /провер|подтверд|точн.*причин/i },
  ],
  [
    { value: "adjusted", label: "Исключить разовый платёж", pattern: /без.*(?:плат[её]ж|38)|исключ.*(?:плат[её]ж|38)/i },
    { value: "method", label: "Показать расчёт нагрузки", pattern: /формул|расч[её]т|как.*(?:счита|посчита|рассчита)/i },
  ],
  [
    { value: "trade", label: "Только Вектор-Торг", pattern: /^(?:(?:только|по|а у)\s+.*торг|вектор[-– ]торг)/i, scope: "trade" },
    { value: "group", label: "Вся группа", pattern: /^(?:вся группа|по всей группе|для всей группы|всю группу)[.!?\s]*$/i },
  ],
  [
    { value: "breakdown", label: "Показать пени по компаниям", pattern: /разбивк|по компаниям|кто заплатил/i },
    { value: "verify", label: "Уточнить связь с просрочкой", pattern: /причин|связ|провер|подтверд/i },
  ],
  [
    { value: "terms", label: "Посмотреть условия оплаты", pattern: /отсроч|услови|срок/i },
    { value: "debt", label: "Рассчитать долг «Меридиана»", pattern: /долг|долж|дебитор|сколько/i },
  ],
];

function answerData(index, scope, followUp) {
  const data = analysisData(index, scope, followUp);
  const nextStep = followUpSteps[index + ":" + followUp] ?? nextSteps[index];
  return nextStep ? { ...data, nextStep } : data;
}

function analysisData(index, scope, followUp) {
  const base = baseAnswerData(index, scope);
  if (!followUp || index === 2) return base;
  const trade = companies[1];
  const manufacturing = companies[0];
  switch (index + ":" + followUp) {
    case "0:breakdown":
      return { title: "Налоговая просрочка по компаниям", text: "На «Вектор-Торг» и «Вектор-Строй» приходится вся выявленная просрочка.",
        headings: ["Компания", "К уплате", "В срок", "Просрочка"],
        rows: late.map(row => [row[0], money(row[7]), money(row[8]), money(row[7] - row[8])]), detail: base.detail };
    case "0:verify":
      return { title: "Что нужно проверить по датам уплаты", text: "Сопоставьте сроки уплаты налогов с остатками денег и датами поступлений. По одной квартальной сводке нельзя подтвердить, что именно вызвало просрочку.",
        headings: ["Компания", "Выручка III квартала", "Поступления III квартала", "Долг покупателей, II → III"],
        rows: late.map(row => [row[0], money(row[2]), money(row[3]), money(row[4]) + " → " + money(row[5])]), detail: base.detail };
    case "1:adjusted":
      return { title: "8,6% без разового платежа", text: "Без планового платежа нагрузка «Вектор-Пром» за III квартал близка к 8,5% во II квартале.",
        stats: [["Без платежа", format((manufacturing[7] - 38) / manufacturing[2] * 100) + "%"], ["С платежом", base.stats[1][1]]],
        detail: "(112 − 38) ÷ 860 × 100% = 8,6%. Это сравнение для «Вектор-Пром»." };
    case "1:method":
      return { title: "Как рассчитана налоговая нагрузка", text: "Делим налоги к уплате на выручку за тот же квартал и умножаем на 100. Изменение измеряем в процентных пунктах.",
        headings: base.headings, rows: base.rows, detail: "Для «Вектор-Пром» расчёт по кварталам — 70 ÷ 820 и 112 ÷ 860." };
    case "3:breakdown":
      return { title: "Пени по компаниям", text: "Из 2,7 млн ₽ пеней 1,9 млн ₽ относятся к «Вектор-Торг», 0,8 млн ₽ — к «Вектор-Строй».",
        headings: base.headings, rows: base.rows, detail: base.detail };
    case "3:verify":
      return { title: "Как проверить связь пеней с просрочкой", text: "Обе компании с пенями также просрочили налоги. Чтобы связать конкретное начисление с платежом, нужны срок уплаты, дата фактической оплаты и разбивка начислений.",
        headings: base.headings, rows: base.rows, detail: base.detail };
    case "4:debt":
      return { title: meridianDebt + " долга перед «Вектор-Торг»", text: "На «Меридиан» приходится 65% долга покупателей «Вектор-Торг» на 30 сентября. Общая сумма долга покупателей — " + money(trade[5]) + ".",
        stats: base.stats, detail: money(trade[5]) + " × 65% = " + meridianDebt + "." };
    case "4:terms":
      return { title: "Отсрочка оплаты выросла до 90 дней", text: meridianTerms + " Условия оплаты по «Вектор-Строй» в исходных данных отсутствуют.", detail: base.detail };
    default:
      return base;
  }
}

const quarterHighlights = [
  {
    topic: 0,
    title: "Налоговая просрочка",
    value: money(late.reduce((total, row) => total + row[7] - row[8], 0)),
    detail: "В срок уплачено " + format(sum(companies, 8)) + " из " + money(sum(companies, 7)) + ".",
    chart: { type: "bar", points: late.map(row => ({ label: row[0], value: row[7] - row[8] })) },
    action: "Состав просрочки",
  },
  {
    topic: 4,
    title: "Долг покупателей «Вектор-Торг»",
    value: money(companies[1][5]),
    detail: "«Меридиан» — " + meridianDebt + " (" + format(meridianShare * 100) + "%).",
    chart: { type: "line", points: [
      { label: "30 июня", value: companies[1][4] },
      { label: "30 сентября", value: companies[1][5] },
    ] },
    action: "Проверить контрагента",
  },
  {
    topic: 2,
    title: "Полнота данных",
    value: full.length + " из " + companies.length + " компаний",
    detail: "У «Вектор-Агро» нет сентября. Срез «Вектор-Логистик» на дату сводки отставал на 12 дней.",
    chart: { type: "radial", complete: full.length, total: companies.length },
    action: "Пропуски в данных",
  },
];
function parseDelimited(text,delimiter){
  const rows=[];
  let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'&&(quoted||cell==="")){
      if(quoted&&text[i+1]==='"'){cell+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted&&c===delimiter){
      row.push(cell);cell="";
    }else if(!quoted&&(c==="\n"||c==="\r")){
      if(c==="\r"&&text[i+1]==="\n") i++;
      row.push(cell);
      if(row.some(value=>value.trim()))rows.push(row);
      row=[];cell="";
    }else cell+=c;
  }
  row.push(cell);
  if(row.some(value=>value.trim()))rows.push(row);
  return rows;
}
function importAnswer(report,mode){
  const filename=report?.filename || report?.name || "Отчёт";
  if(!report?.sample){
    return {title:"Файл в каталоге",text:filename,note:"Для вопросов с расчётом добавьте таблицу в CSV или TSV. Этот файл можно открыть из карточки отчёта."};
  }
  const {headers,rows,totals,totalRows}=report.sample;
  if(mode==="totals"&&totals.length){
    return {title:"Суммы по числовым столбцам",text:"Посчитано по всем строкам файла «"+filename+"».",stats:[["Строк с данными",format(totalRows,0)]],headings:["Столбец","Сумма"],rows:totals.map(([key,value])=>[key,format(value,4)]),detail:"Суммируются столбцы, в которых все непустые значения являются числами. Пустые ячейки пропускаются."};
  }
  return {title:"Данные отчёта",text:filename,stats:[["Строк с данными",format(totalRows,0)]],headings:headers,rows,detail:mode==="totals"?"Нет столбцов, целиком состоящих из чисел. Ниже показан фрагмент файла.":"Первые "+rows.length+" строк"+(totalRows>rows.length?" из "+totalRows:"")+"."};
}
function reportEvidence(index, scope, data) {
  const number = value => format(value);
  if (index === 0 || index === 3) {
    const showPenalties = index === 3;
    return {
      label: "Исходная таблица · III квартал, млн ₽",
      headings: ["Компания", "К уплате", "В срок", showPenalties ? "Пени" : "Просрочка"],
      rows: companies.map(row => [row[0], number(row[7]), number(row[8]), number(showPenalties ? row[9] : row[7] - row[8])]),
      highlighted: companies.flatMap((row, i) => (showPenalties ? row[9] > 0 : row[7] > row[8]) ? [i] : []),
      explanation: showPenalties
        ? "Сумма рассчитана по доступным данным столбца «Пени». Пропущенный месяц Вектор-Агро не оценивался. Выделены компании с ненулевой суммой."
        : "По доступным строкам 282 млн ₽ к уплате минус 233 млн ₽, уплаченных в срок, дают 49 млн ₽ просрочки. Пропущенный месяц Вектор-Агро не оценивался. Выделены компании с выявленной просрочкой.",
    };
  }
  if (index === 1) {
    const leader = baseAnswerData(1).bars[0][0];
    return {
      label: "Исходная таблица · II и III кварталы, млн ₽",
      headings: ["Компания", "Выручка II", "Налоги II", "Выручка III", "Налоги III"],
      rows: full.map(row => [row[0], ...[row[1], row[6], row[2], row[7]].map(number)]),
      highlighted: full.flatMap((row, i) => row[0] === leader ? [i] : []),
      explanation: "Налоги разделены на выручку за тот же квартал. У «Вектор-Пром» в 112 млн ₽ включено плановое погашение налоговой отсрочки на 38 млн ₽, предоставленной в 2025 году. «Вектор-Агро» исключён из сравнения из-за отсутствия данных за сентябрь.",
    };
  }
  if (index === 2) {
    return {
      label: "Исходная таблица · II и III кварталы, млн ₽",
      headings: ["Компания", "Выручка II", "Выручка III"],
      rows: companies.map(row => [row[0], number(row[1]), number(row[2])]),
      highlighted: companies.flatMap((row, i) => (scope === "trade" ? row === companies[1] : full.includes(row)) ? [i] : []),
      explanation: "Темп роста рассчитан по суммам выручки за оба квартала. Выделенные компании вошли в сравнение."
        + (scope === "trade" ? "" : " " + agro + " " + logistics),
    };
  }
  const source = index === 4 ? baseAnswerData(4) : data;
  return {
    label: index === 4 ? "Дополнительные сведения к исходной таблице" : "Фрагмент данных отчёта",
    headings: source.headings,
    rows: source.rows,
    highlighted: source.rows?.map((_, i) => i),
    explanation: index === 4
      ? "Сопоставлены сведения о покупателе «Вектор-Торг» и основном заказчике «Вектор-Строй». В обоих случаях указан «Меридиан»."
      : undefined,
  };
}
function reportOverview(report) {
  if (report.editorial?.composition && report.answer === undefined) {
    return { status: "info", summary: report.editorial.title };
  }
  if (report.fileReportId && report.answer === undefined) {
    return { status: "info", summary: report.editorial?.title ?? "Сохранён разбор загруженного отчёта." };
  }
  if (report.type === "imported" || report.answer === undefined) {
    const total = report.sample?.totalRows;
    return {
      status: "pending",
      summary: total === undefined ? "Главный вывод ещё не сформирован." : "Строк с данными — " + format(total, 0) + ". Главный вывод ещё не сформирован.",
    };
  }
  const { title } = answerData(report.answer, report.scope, report.followUp);
  if (report.id === demoReport.id) {
    return { status: "attention", summary: title + ". У двух компаний выросла дебиторская задолженность." };
  }
  if (report.answer === 0 || report.answer === 3) {
    return {
      status: "info",
      summary: report.editorial?.title ?? title + " по имеющимся данным.",
    };
  }
  if (report.answer === 2) {
    return {
      status: "info",
      summary: report.editorial?.title ?? (report.scope === "trade" ? title + "." : title + " по пяти компаниям с полными данными."),
    };
  }
  return {
    status: "info",
    summary: report.editorial?.title ?? (report.answer === 1 ? title + " к II кварталу, включая плановый платёж." : title + "."),
  };
}
function dominantQuestion(text){
  const flat=text.toLocaleLowerCase("ru").replaceAll("ё","е");
  if(/пен[ией]/.test(flat))return 3;
  if(/контрагент|меридиан|общ(ий|ие) (покупател|заказчик)/.test(flat))return 4;
  if(/нагруз|к(акая|то).*налог/.test(flat))return 1;
  if(/налог|просроч/.test(flat))return 0;
  if(/выруч/.test(flat))return 2;
  return undefined;
}

function removeReports(workspace, ids) {
  const reports = workspace.reports ?? starter;
  const removed = reports.filter(report => ids.has(report.id));
  if (!removed.length) return {};
  const remaining = reports.filter(report => !ids.has(report.id)).map(report =>
    (ids.has(report.sourceReportId) || (report.id === "saved-example" && ids.has("revenue") && report.sourceReportId === undefined))
      ? { ...report, sourceReportId: null } : report);
  const retainedReportSources = { ...workspace.retainedReportSources };
  const chats = { ...workspace.chats };
  const reportChatTitles = { ...workspace.reportChatTitles };
  const chatContexts = { ...workspace.chatContexts };
  for (const report of removed) {
    const { id } = report;
    if (report.type === "imported" && remaining.some(candidate => candidate.fileReportId === id ||
      candidate.editorial?.composition?.some(block => block.origin?.fileReportId === id))) {
      retainedReportSources[id] = report;
    }
    delete chats[id];
    delete reportChatTitles[id];
    delete chatContexts[id];
  }
  for (const [chatId, context] of Object.entries(chatContexts)) {
    chatContexts[chatId] = context.filter(reportId => !ids.has(reportId));
  }
  return { reports: remaining, chats, chatContexts, reportChatTitles, retainedReportSources };
}

export { format, groups, starter, demoReport, quarterHighlights, questions, reportNames, reportFollowUps, period, answerData, importAnswer, removeReports, reportEvidence, reportOverview, parseDelimited, dominantQuestion, reportTableSeries, nextStepContent, nextStepQuestion };
