import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X } from "lucide-react";

export function ProjectDetails({ author }) {
  return <Alert role="region" aria-label="Сведения о работе" className="submission-banner px-4 py-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <AlertDescription className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <strong className="font-semibold text-foreground">{author}</strong>
        <time dateTime="2026-12-11">11 декабря 2026</time>
        <span>На прототип — около 4–5 часов</span>
        <span>Подготовка и подбор референсов отдельно не замерялись</span>
      </AlertDescription>
      <Dialog>
        <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>Подробнее о проекте</DialogTrigger>
        <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-3xl sm:p-6">
          <DialogHeader className="pr-10">
            <DialogTitle className="text-xl font-semibold">О проекте</DialogTitle>
            <DialogDescription>Прототип финансовой аналитики группы «Вектор»</DialogDescription>
          </DialogHeader>
          <DialogClose render={<Button variant="ghost" size="icon-sm" className="absolute top-4 right-4" aria-label="Закрыть сведения о проекте" />}><X /></DialogClose>
          <Tabs defaultValue="development" className="gap-4">
            <TabsList aria-label="Разделы проекта" className="max-w-full">
              <TabsTrigger value="development">Для разработки</TabsTrigger>
              <TabsTrigger value="alternatives">Отклонённые варианты</TabsTrigger>
            </TabsList>
            <TabsContent value="development">
              <dl className="grid gap-4 leading-relaxed">
                <div>
                  <dt className="font-semibold">Экраны</dt>
                  <dd>Каталог с типовыми, сохранёнными и загруженными отчётами. Из строки открывается чат по отчёту. Справа в чате открываются источник вывода или конструктор.</dd>
                </div>
                <div>
                  <dt className="font-semibold">Ответ и источники</dt>
                  <dd>Пять тем из ТЗ. Для каждой вывести краткий вывод, показатели, график или таблицу и следующий шаг. По кнопке источника показать строки исходных данных и расчёт. При неоднозначном вопросе предложить уточнение.</dd>
                </div>
                <div>
                  <dt className="font-semibold">Проверки данных</dt>
                  <dd>Неполный квартал исключать из сопоставления периодов. Устаревший срез помечать датой. Плановое погашение отсрочки учитывать в фактической нагрузке и отдельно показать показатель без него. Причины, для которых нужны выписки или детализация, формулировать как гипотезы.</dd>
                </div>
                <div>
                  <dt className="font-semibold">Состояния и сохранение</dt>
                  <dd>Предусмотреть пустой каталог, загрузку, уточнение вопроса и отсутствие подходящих данных. Для сохранения требуются название и хотя бы один заполненный блок. Сохранять состав блоков, их источники, выбранный вид графика и связь с исходным отчётом.</dd>
                </div>
                <div>
                  <dt className="font-semibold">Критерии готовности</dt>
                  <dd>На экране шириной 1440 px один HTML работает без сети. Все пять ответов совпадают с исходными данными, у выводов открываются источники, уточнение меняет ответ, а сохранённый результат виден рядом с типовым отчётом и выгружается в PDF.</dd>
                </div>
              </dl>
            </TabsContent>
            <TabsContent value="alternatives">
              <ul className="grid list-disc gap-3 pl-5 leading-relaxed">
                <li><strong>Чат первым на главной.</strong> Директору приходилось прокручивать страницу до отчётов, чтобы увидеть статусы и главные выводы.</li>
                <li><strong>Папки как основной каталог.</strong> Папка скрывала выводы и связь сохранённого разбора с исходным отчётом.</li>
                <li><strong>Действия у каждого фрагмента ответа.</strong> Повторяющиеся команды мешали читать ответ целиком и разрывали связь текста с графиком.</li>
              </ul>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  </Alert>;
}
