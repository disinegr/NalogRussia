const format = (n, digits=1) => new Intl.NumberFormat("ru-RU",{maximumFractionDigits:digits}).format(n);
const money = n => format(n)+" млн ₽";
const period = "III квартал 2026";
const groups = [{id:"finance",name:"Финансы"},{id:"tax",name:"Налоги"},{id:"partners",name:"Контрагенты"}];
const starter = [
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
function answerData(index, scope) {
  if(index===0){
    const due=sum(companies,7), paid=sum(companies,8);
    return {title:money(due-paid)+" не уплачено в срок",text:"Вся выявленная просрочка приходится на Вектор-Торг и Вектор-Строй. У обеих выросла выручка, но поступления за квартал были ниже выручки, а долг покупателей вырос. У Вектор-Торг возможный фактор — отсрочка Меридиану с 30 до 90 дней.",stats:[["К уплате",money(due)],["Уплачено в срок",money(paid)]],bars:late.map(r=>[r[0],r[7]-r[8]]),unit:" млн ₽",headings:["Компания","Налоги − уплачено вовремя","Выручка II → III","Поступления III","Долг покупателей II → III"],rows:late.map(r=>[r[0],r[7]+" − "+r[8]+" = "+(r[7]-r[8]),r[1]+" → "+r[2],r[3],r[4]+" → "+r[5]]),detail:"Таблица в млн ₽. Причины можно подтвердить по датам поступлений и остаткам денег на даты платежей. Условия оплаты Меридиана по Вектор-Строй не указаны. Вектор-Пром уплатил все 112 млн ₽ вовремя, включая плановый платёж 38 млн ₽.",note:agro+" "+logistics};
  }
  if(index===1){
    const rates=full.map(r=>[r[0],100*r[6]/r[1],100*r[7]/r[2]]).sort((a,b)=>(b[2]-b[1])-(a[2]-a[1]));
    return {title:"Вектор-Пром: +"+format(rates[0][2]-rates[0][1])+" п. п.",text:"Налоговая нагрузка выросла с "+format(rates[0][1])+"% до "+format(rates[0][2])+"%. В III квартал входит разовый плановый платёж 38 млн ₽. Без этого платежа показатель для сравнения составляет 8,6%.",stats:[["II квартал",format(rates[0][1])+"%"],["III квартал",format(rates[0][2])+"%"]],bars:rates.map(r=>[r[0],r[2]-r[1]]),unit:" п. п.",headings:["Компания","II квартал","III квартал","Изменение"],rows:rates.map(r=>[r[0],format(r[1])+"%",format(r[2])+"%",format(r[2]-r[1])+" п. п."]),detail:"Налоговая нагрузка = налоги к уплате ÷ выручка. Изменение — разница процентов, в процентных пунктах.",note:agro+" Компания исключена из сравнения. "+logistics};
  }
  if(index===2){
    const selected=scope==="trade"?[companies[1]]:full;
    const before=sum(selected,1), after=sum(selected,2);
    return {title:"Выручка выросла на "+format((after-before)/before*100)+"%",text:scope==="trade"?"Срез: только Вектор-Торг.":"Сравнение по пяти компаниям с данными за оба полных квартала.",stats:[["II квартал",money(before)],["III квартал",money(after)],["Рост",money(after-before)]],bars:[["II квартал",before],["III квартал",after]],unit:" млн ₽",headings:["Компания","II квартал, млн ₽","III квартал, млн ₽"],rows:selected.map(r=>r.slice(0,3)),detail:"Рост = (выручка III квартала − выручка II квартала) ÷ выручка II квартала × 100%."+(!scope?" Суммы по всем доступным строкам: 2 295 и 2 538 млн ₽. Охват периодов различается.":""),note:scope?"":agro+" "+logistics};
  }
  if(index===3){
    return {title:money(sum(companies,9))+" пеней",text:"По доступным данным пени есть у Вектор-Торг и Вектор-Строй. У этих же компаний есть налоги, которые не уплатили в срок.",stats:late.map(r=>[r[0],money(r[9])]),bars:late.map(r=>[r[0],r[9]]),unit:" млн ₽",headings:["Компания","Пени, млн ₽","Не уплачено в срок, млн ₽"],rows:late.map(r=>[r[0],format(r[9]),r[7]-r[8]]),detail:"Даты и разбивка по налоговым платежам для проверки конкретных начислений отсутствуют.",note:agro+" "+logistics};
  }
  return {title:"Меридиан связан с двумя компаниями",text:"ООО «Меридиан» — основной заказчик Вектор-Строй. На него также приходится 65% долга покупателей перед Вектор-Торг на 30 сентября.",stats:[["Доля в долге покупателей Вектор-Торг","65%"],["Долг Меридиана перед Вектор-Торг",money(companies[1][5]*.65)]],headings:["Компания","Связь с Меридианом","Подтверждение"],rows:[["Вектор-Торг","Крупный покупатель","330 × 65% = 214,5 млн ₽"],["Вектор-Строй","Основной заказчик","Доля в заказах не указана"]],detail:"Источник: дополнительные сведения тестового задания о компаниях Вектор-Торг и Вектор-Строй."};
}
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
    return {
      label: "Исходная таблица · II и III кварталы, млн ₽",
      headings: ["Компания", "Выручка II", "Налоги II", "Выручка III", "Налоги III"],
      rows: full.map(row => [row[0], ...[row[1], row[6], row[2], row[7]].map(number)]),
      highlighted: full.flatMap((row, i) => row[0] === data.bars[0][0] ? [i] : []),
      explanation: "Для каждой компании налоги разделены на выручку. Затем сопоставлены доли за два квартала. Выделено наибольшее изменение.",
    };
  }
  if (index === 2) {
    return {
      label: "Исходная таблица · II и III кварталы, млн ₽",
      headings: ["Компания", "Выручка II", "Выручка III"],
      rows: companies.map(row => [row[0], number(row[1]), number(row[2])]),
      highlighted: companies.flatMap((row, i) => (scope === "trade" ? row === companies[1] : full.includes(row)) ? [i] : []),
      explanation: "Темп роста рассчитан по суммам выручки за оба квартала. Выделенные компании вошли в сравнение.",
    };
  }
  return {
    label: index === 4 ? "Дополнительные сведения к исходной таблице" : "Фрагмент данных отчёта",
    headings: data.headings,
    rows: data.rows,
    highlighted: data.rows?.map((_, i) => i),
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
  const { title, bars } = answerData(report.answer, report.scope);
  if (report.answer === 0 || report.answer === 3) {
    return {
      status: bars.some(([, amount]) => amount > 0) ? "attention" : "info",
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

export { format, groups, starter, questions, reportNames, period, answerData, importAnswer, removeReports, reportEvidence, reportOverview, parseDelimited, dominantQuestion };
