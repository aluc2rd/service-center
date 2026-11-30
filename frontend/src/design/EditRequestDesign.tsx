// @ts-nocheck
import './styles/fonts.css';
import './styles/indexE5.css';
import './styles/controls.css';
import { formatDate, formatDateOnly } from '../utils/formatters';

const formatDateTime = (value) => formatDate(value).replace(',', '');
const rub = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? `${number.toLocaleString('ru-RU')} ₽` : '—';
};
const totalWorksParts = (order) =>
  Number(order?.totals?.works_total ?? 0) + Number(order?.totals?.parts_total ?? 0);
const lastPayment = (order) => order?.payments?.[order.payments.length - 1] ?? null;

export default function EditRequestDesign({ orderNumber, order, loading, error, onSave }) {
  const works = order?.works ?? [];
  const parts = order?.parts ?? [];

  return (
    <div id="main">
      <div data-framer-root="" className="framer-KgNuN framer-7iLrv framer-t3mSk framer-tevE2 framer-iV8IJ framer-1dq872v" style={{ minHeight: "100vh", width: "auto" }}>
        <header className="framer-dxmpjx" data-border="true" data-framer-name="Верхняя панель">
          <div className="framer-myn1fv" data-framer-name="Логотип">
            <div className="framer-1u2kckl" data-framer-name="Знак сервиса">
              <img className="framer-5fp6J framer-61eig0" data-framer-name="Wrench" src="/images/wrench-white.svg" width="24" height="24" alt="Wrench" />
            </div>
            <div className="framer-9dfckr" data-framer-name="СервисЦентр" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-q32cj0" data-styles-preset="z2xZicNWH" dir="auto">СервисЦентр</p>
            </div>
          </div>
          <nav className="framer-15iiv0k" data-framer-name="Навигация">
            <div className="framer-1s7bg45" data-border="true" data-framer-name="Заявки">
              <div className="framer-m3cxva" data-framer-name="Заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "var(--token-avSssoC1_)" }}>
                  <span style={{ "--framer-text-color": "var(--token-avSssoC1_)" }} className="framer-text">Заявки</span>
                </p>
              </div>
            </div>
            <div className="framer-wd1gdp" data-framer-name="Статистика">
              <div className="framer-1nvaqq5" data-framer-name="Статистика" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "var(--token-tJTo39HtH)" }}>
                  <span style={{ "--framer-text-color": "var(--token-tJTo39HtH)" }} className="framer-text">Статистика</span>
                </p>
              </div>
            </div>
          </nav>
          <div className="framer-1hgvgu2" data-framer-name="Пользователь">
            <img className="framer-kcB2D framer-1aw4aal" data-framer-name="Bell" src="/images/bell-darkgray.svg" width="24" height="24" alt="Bell" />
            <div className="framer-1bo7yqp" data-framer-name="Аватар">
              <div className="framer-1qezkl6" data-framer-name="ИС" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "var(--token-avSssoC1_)" }}>
                  <span style={{ "--framer-text-color": "var(--token-avSssoC1_)" }} className="framer-text">ИС</span>
                </p>
              </div>
            </div>
            <div className="framer-1yjems3" data-framer-name="Соколова И.П." data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Соколова И.</p>
            </div>
            <img className="framer-rjFuH framer-18kg7u9" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
          </div>
        </header>
        <div className="framer-1gquy2" data-framer-name="Рабочая область">
          <a className="framer-1j938je framer-1d70v6f" data-framer-name="Назад к списку" href="/">
            <img className="framer-kVQN1 framer-1feuoqs" data-framer-name="Arrow Left" src="/images/arrow-left-blue.svg" width="24" height="24" alt="Arrow Left" />
            <div className="framer-yyx5t0" data-framer-name="Назад к списку" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#1677FF" }}>
                <span style={{ "--framer-text-color": "#1677FF" }} className="framer-text">Назад к списку</span>
              </p>
            </div>
          </a>
          <div className="framer-pgs660" data-framer-name="Заявка № 6 — редактирование" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
            <h1 className="framer-text framer-styles-preset-5jx31b" data-styles-preset="ocTwkoZFu" dir="auto">{`Заявка № ${order?.number ?? orderNumber ?? 5} — редактирование`}</h1>
          </div>
          <div className="framer-ii4o6f" data-framer-name="Форма редактирования">
            <div className="framer-1xsu1be" data-framer-name="Сведения о заявке">
              <div className="framer-tg40u0" data-framer-name="Сведения о заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <h2 dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600" }} className="framer-text">Сведения о заявке</span>
                </h2>
              </div>
              <div className="framer-164qy26" data-framer-name="Клиент и устройство">
                <div className="framer-re0r9t" data-framer-name="Клиент">
                  <div className="framer-aog5ed" data-framer-name="Подпись">
                    <div className="framer-vmt86b" data-framer-name="Клиент" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Клиент</p>
                    </div>
                  </div>
                  <div className="framer-151no5u" data-border="true" data-framer-name="Поле">
                    <div className="framer-2ket4w" data-framer-name="Васильева Татьяна Игоревна" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                        <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order?.client.full_name ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="framer-opgmmg" data-framer-name="+79876543210, Казань" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                      <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order ? `${order.client.phone}, ${order.client.city}` : '—'}</span>
                    </p>
                  </div>
                </div>
                <div className="framer-xzg305" data-framer-name="Устройство">
                  <div className="framer-1eibx66" data-framer-name="Подпись">
                    <div className="framer-ipyst8" data-framer-name="Устройство" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Устройство</p>
                    </div>
                  </div>
                  <div className="framer-1b9zy0h" data-border="true" data-framer-name="Поле">
                    <div className="framer-c81ecz" data-framer-name="Redmi Note 12 — серийный номер L9TQZM4455" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                        <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order ? `${order.device.model} — серийный номер ${order.device.serial_number ?? '—'}` : '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="framer-v6m9lw" data-framer-name="Приёмка">
                <div className="framer-1i0xnno" data-framer-name="Дата и время приёмки">
                  <div className="framer-guee9h" data-framer-name="Подпись">
                    <div className="framer-1fe8dwl" data-framer-name="Дата и время приёмки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Дата и время приёмки</p>
                    </div>
                  </div>
                  <div className="framer-ll6pox" data-border="true" data-framer-name="Поле">
                    <div className="framer-16oc72z" data-framer-name="21.09.2026 10:05" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                        <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order ? formatDateTime(order.received_at) : '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="framer-oabs9e" data-framer-name="Способ подачи заявки">
                  <div className="framer-jnrhw" data-framer-name="Подпись">
                    <div className="framer-1j3k0k9" data-framer-name="Способ подачи заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Способ подачи заявки</p>
                    </div>
                  </div>
                  <div className="framer-1prg4ix" data-border="true" data-framer-name="Поле">
                    <div className="framer-1p2icis" data-framer-name="в пункте" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                        <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">{order?.submission_method ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="framer-y6b7j4" data-framer-name="Заявленное состояние">
                <div className="framer-mr2th9" data-framer-name="Заявленная неисправность">
                  <div className="framer-dgsogw" data-framer-name="Подпись">
                    <div className="framer-1wg0t42" data-framer-name="Заявленная неисправность" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Заявленная неисправность</p>
                    </div>
                  </div>
                  <div className="framer-10r07ax" data-border="true" data-framer-name="Поле">
                    <div className="framer-a6hqtw" data-framer-name="Не заряжается, кабель не фиксируется" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                        <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order?.claimed_defect ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="framer-bkchww" data-framer-name="Состояние и комплектность при приёмке">
                  <div className="framer-93x7yp" data-framer-name="Подпись">
                    <div className="framer-xvgmbn" data-framer-name="Состояние и комплектность при приёмке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Состояние и комплектность при приёмке</p>
                    </div>
                  </div>
                  <div className="framer-1pjpd9f" data-border="true" data-framer-name="Поле">
                    <div className="framer-1i7jfs4" data-framer-name="Глубокие царашины, комплект: зарядное устройство" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                        <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">{order?.intake_condition ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-9zhd0x" data-framer-name="Статус и исполнение">
              <div className="framer-l72i3t" data-framer-name="Статус и исполнение" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <h2 dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600" }} className="framer-text">Статус и исполнение</span>
                </h2>
              </div>
              <div className="framer-zk4vrw" data-framer-name="Статус и исполнитель">
                <div className="framer-pc2ep9" data-framer-name="Статус заявки">
                  <div className="framer-n8tfz7" data-framer-name="Подпись">
                    <div className="framer-1ssr2ff" data-framer-name="*" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#FF4D4F" }}>
                        <span style={{ "--framer-text-color": "#FF4D4F" }} className="framer-text">*</span>
                      </p>
                    </div>
                    <div className="framer-15itcof" data-framer-name="Статус заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Статус заявки</p>
                    </div>
                  </div>
                  <div className="framer-1280ti1" data-border="true" data-framer-name="Поле">
                    <div className="framer-sbloou" data-framer-name="В ремонте" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                        <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">{order?.status.name ?? '—'}</span>
                      </p>
                    </div>
                    <img className="framer-rjFuH framer-1adrtyq" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                  </div>
                </div>
                <div className="framer-nm4kn7" data-framer-name="Исполнитель">
                  <div className="framer-118z9l0" data-framer-name="Подпись">
                    <div className="framer-n13u19" data-framer-name="Исполнитель" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Исполнитель</p>
                    </div>
                  </div>
                  <div className="framer-tw01hg" data-border="true" data-framer-name="Поле">
                    <div className="framer-10nhtkq" data-framer-name="Фёдоров Артём" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                        <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">{order?.assigned_employee?.full_name ?? 'не назначен'}</span>
                      </p>
                    </div>
                    <img className="framer-rjFuH framer-1b26kh4" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                  </div>
                </div>
              </div>
              <div className="framer-qo48ii" data-framer-name="Диагностика и плановая выдача">
                <div className="framer-9waprp" data-framer-name="Результаты диагностики">
                  <div className="framer-1gp93fn" data-framer-name="Подпись">
                    <div className="framer-8przwb" data-framer-name="Результаты диагностики" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Результаты диагностики</p>
                    </div>
                  </div>
                  <div className="framer-r7jd3b" data-border="true" data-framer-name="Поле">
                    <div className="framer-1oj4x95" data-framer-name="Износ разъёма зарядки, отказ контроллера питания" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                        <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">{order?.diagnostics_result ?? '—'}</span>
                      </p>
                    </div>
                  </div>
                </div>
                <div className="framer-t2xb7m" data-framer-name="Плановая дата выдачи">
                  <div className="framer-3yphn6" data-framer-name="Подпись">
                    <div className="framer-8k2ibf" data-framer-name="Плановая дата выдачи" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Плановая дата выдачи</p>
                    </div>
                  </div>
                  <div className="framer-1xoadox" data-border="true" data-framer-name="Поле">
                    <div className="framer-3q56iq" data-framer-name="25.09.2026" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                        <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">{order ? formatDateOnly(order.planned_ready_on) : '—'}</span>
                      </p>
                    </div>
                    <img className="framer-vAXF2 framer-xyywf9" data-framer-name="Calendar" src="/images/calendar-gray.svg" width="24" height="24" alt="Calendar" />
                  </div>
                </div>
              </div>
              <div className="framer-bumdrc" data-framer-name="Фактическая выдача и оценка">
                <div className="framer-1oa9jus" data-framer-name="Дата и время фактической выдачи">
                  <div className="framer-1dx00pf" data-framer-name="Подпись">
                    <div className="framer-uj2qp8" data-framer-name="Дата и время фактической выдачи" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Дата и время фактической выдачи</p>
                    </div>
                  </div>
                  <div className="framer-ix6d2x" data-border="true" data-framer-name="Поле">
                    <img className="framer-vAXF2 framer-1t2ylpn" data-framer-name="Calendar" src="/images/calendar-gray.svg" width="24" height="24" alt="Calendar" />
                  </div>
                  <div className="framer-gx72mc" data-framer-name="Заполняется при переводе в статус „Выдана“" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                      <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">{order?.issued_at ? `Выдана: ${formatDateTime(order.issued_at)}` : 'Заполняется при переводе в статус "Выдана"'}</span>
                    </p>
                  </div>
                </div>
                <div className="framer-w9hjyf" data-framer-name="Оценка качества ремонта">
                  <div className="framer-etjk6a" data-framer-name="Оценка качества ремонта" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Оценка качества ремонта</p>
                  </div>
                  <div className="framer-npofsq" data-framer-name="Неактивная оценка">
                    <img className="framer-n8s1h framer-143jbbz" data-framer-name="Star" src="/images/star-lightgray.svg" width="24" height="24" alt="Star" />
                    <img className="framer-n8s1h framer-1m2evvr" data-framer-name="Star" src="/images/star-lightgray.svg" width="24" height="24" alt="Star" />
                    <img className="framer-n8s1h framer-13mn909" data-framer-name="Star" src="/images/star-lightgray.svg" width="24" height="24" alt="Star" />
                    <img className="framer-n8s1h framer-ad88it" data-framer-name="Star" src="/images/star-lightgray.svg" width="24" height="24" alt="Star" />
                    <img className="framer-n8s1h framer-13rlkrj" data-framer-name="Star" src="/images/star-lightgray.svg" width="24" height="24" alt="Star" />
                  </div>
                  <div className="framer-1ojuedl" data-framer-name="Заполняется после выдачи заявки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                      <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">{order?.quality_rating ? `Оценка: ${order.quality_rating} из 5` : 'Заполняется после выдачи заявки'}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="framer-atezv" data-framer-name="Выполненные работы">
              <div className="framer-kafl76" data-framer-name="Выполненные работы" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <h2 dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600" }} className="framer-text">Выполненные работы</span>
                </h2>
              </div>
              <div className="framer-1m163w4" data-border="true" data-framer-name="Таблица">
                <div className="framer-gf3qh4" data-border="true" data-framer-name="Заголовки">
                  <div className="framer-70876s" data-framer-name="Работа">
                    <div className="framer-l0fctx" data-framer-name="Работа" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Работа</p>
                    </div>
                  </div>
                  <div className="framer-ez4by7" data-framer-name="Дата выполнения">
                    <div className="framer-4uldqu" data-framer-name="Дата выполнения" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Дата выполнения</p>
                    </div>
                  </div>
                  <div className="framer-104mrcr" data-framer-name="Часы">
                    <div className="framer-pmxdr4" data-framer-name="Часы" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Часы</p>
                    </div>
                  </div>
                  <div className="framer-7890wg" data-framer-name="Цена на момент работы">
                    <div className="framer-5pf4t4" data-framer-name="Цена на момент работы" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Цена на момент работы</p>
                    </div>
                  </div>
                  <div className="framer-adsbk" data-framer-name="Примечание">
                    <div className="framer-1r3kctk" data-framer-name="Примечание" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Примечание</p>
                    </div>
                  </div>
                  <div className="framer-twn5ub" data-framer-name="Удаление строки"></div>
                </div>
                {works.map((work, index) => (
                  <div key={`${work.work_type_id}-${index}`} className={index === works.length - 1 ? 'framer-nfpgzg' : 'framer-1v1gbzl'} data-border="true" data-framer-name="Строка данных">
                    <div className="framer-mkiy4x" data-framer-name="Работа">
                      <div className="framer-1ho7cb5" data-framer-name={work.name} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{work.name}</p>
                      </div>
                    </div>
                    <div className="framer-5r3pvv" data-framer-name="Дата выполнения">
                      <div className="framer-qoq8ty" data-framer-name={formatDateOnly(work.performed_on)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{formatDateOnly(work.performed_on)}</p>
                      </div>
                    </div>
                    <div className="framer-1chx9i0" data-framer-name="Часы">
                      <div className="framer-6h3ent" data-framer-name={String(work.actual_hours ?? work.norm_hours ?? '—')} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{work.actual_hours ?? work.norm_hours ?? '—'}</p>
                      </div>
                    </div>
                    <div className="framer-1xoxlme" data-framer-name="Цена на момент работы">
                      <div className="framer-3n8lfh" data-framer-name={rub(work.price)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{rub(work.price)}</p>
                      </div>
                    </div>
                    <div className="framer-1hutkki" data-framer-name="Примечание">
                      <div className="framer-lvavyb" data-framer-name={work.note ?? '—'} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{work.note ?? '—'}</p>
                      </div>
                    </div>
                    <div className="framer-18cy0tk" data-framer-name="Удаление строки">
                      <img className="framer-i40Z4 framer-wd3hzg" data-framer-name="Trash" src="/images/trash-red.svg" width="24" height="24" alt="Trash" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="framer-kj00j9" data-border="true" data-framer-name="Добавить работу">
                <img className="framer-K11hZ framer-6l4olf" data-framer-name="Plus" src="/images/plus-blue.svg" width="24" height="24" alt="Plus" />
                <div className="framer-149vd8s" data-framer-name="Добавить работу" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(22, 119, 255)" }}>
                    <span style={{ "--framer-text-color": "rgb(22, 119, 255)" }} className="framer-text">Добавить работа</span>
                  </p>
                </div>
              </div>
              <div className="framer-1f1yprg" data-framer-name="Добавление работы">
                <div className="framer-1t3120d" data-framer-name="Вид работы">
                  <div className="framer-15jjenp" data-framer-name="Подпись">
                    <div className="framer-axgc61" data-framer-name="Вид работы" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Вид работы</p>
                    </div>
                  </div>
                  <div className="framer-1iqivhk" data-border="true" data-framer-name="Поле">
                    <img className="framer-rjFuH framer-3onqmk" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                  </div>
                  <div className="framer-1whpjcl" data-border="true" data-framer-name="Раскрытый список">
                    <div className="framer-1pamshy" data-framer-name="Замена аккумулятора">
                      <div className="framer-9n1l1x" data-framer-name="Замена аккумулятора" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(191, 191, 191)" }}>
                          <span style={{ "--framer-text-color": "rgb(191, 191, 191)" }} className="framer-text">Диагностика</span>
                        </p>
                      </div>
                      <div className="framer-1cxfzxq" data-framer-name="Уже в заявке">
                        <div className="framer-1wumhf0" data-framer-name="уже в заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                          <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                            <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">уже в заявке</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1f6i7te" data-framer-name="Замена разъёма зарядки">
                      <div className="framer-128vmj" data-framer-name="Замена разъёма зарядки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(191, 191, 191)" }}>
                          <span style={{ "--framer-text-color": "rgb(191, 191, 191)" }} className="framer-text">Замена аккумулятора</span>
                        </p>
                      </div>
                      <div className="framer-8zcxzt" data-framer-name="Уже в заявке">
                        <div className="framer-1k438du" data-framer-name="уже в заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                          <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                            <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">уже в заявке</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1fmkref" data-framer-name="Диагностика (1 500 ₽)">
                      <div className="framer-obhf4j" data-framer-name="Диагностика (1 500 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Замена дисплейного модуля (4 500 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-ulmflf" data-framer-name="Замена экрана (4 500 ₽)">
                      <div className="framer-mbtb6y" data-framer-name="Замена экрана (4 500 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Чистка после залития (3 000 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-1mzed0j" data-framer-name="Установка и обновление ПО (1 200 ₽)">
                      <div className="framer-ihjwyj" data-framer-name="Установка и обновление ПО (1 200 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Замена клавиатуры ноутбука (2 500 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-lrb8vi" data-framer-name="Чистка и профилактика (900 ₽)">
                      <div className="framer-bylavs" data-framer-name="Чистка и профилактика (900 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Гарантийное обслуживание (0 ₽)</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="framer-1u1kqyu" data-framer-name="Дата выполнения">
                  <div className="framer-32n806" data-framer-name="Подпись">
                    <div className="framer-1mv5pi5" data-framer-name="Дата выполнения" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Дата выполнения</p>
                    </div>
                  </div>
                  <div className="framer-1sa63xs" data-border="true" data-framer-name="Поле">
                    <img className="framer-vAXF2 framer-dmf2lj" data-framer-name="Calendar" src="/images/calendar-gray.svg" width="24" height="24" alt="Calendar" />
                  </div>
                </div>
                <div className="framer-1owoy3o" data-framer-name="Часы">
                  <div className="framer-1iwmtk1" data-framer-name="Подпись">
                    <div className="framer-1bf7yle" data-framer-name="Часы" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Часы</p>
                    </div>
                  </div>
                  <div className="framer-1d2rjag" data-border="true" data-framer-name="Поле"></div>
                </div>
                <div className="framer-4dl3j9" data-framer-name="Цена">
                  <div className="framer-10eaz51" data-framer-name="Подпись">
                    <div className="framer-oj4p8s" data-framer-name="Цена" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Цена</p>
                    </div>
                  </div>
                  <div className="framer-169sawp" data-border="true" data-framer-name="Поле">
                    <div className="framer-x1sud2" data-framer-name="—" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                        <span style={{ "--framer-text-color": "#262626" }} className="framer-text">—</span>
                      </p>
                    </div>
                  </div>
                  <div className="framer-1lzyatu" data-framer-name="подставляется из прейскуранта" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                      <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">подставляется из прейскуранта</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-r0spbo" data-framer-name="Работы: 6 300 ₽" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-alignment": "right" }}>{`Работы: ${rub(order?.totals.works_total)}`}</p>
              </div>
            </div>
            <div className="framer-dhef3h" data-framer-name="Установленные запчасти">
              <div className="framer-1gcv1bt" data-framer-name="Установленные запчасти" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <h2 dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "16px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600" }} className="framer-text">Установленные запчасти</span>
                </h2>
              </div>
              <div className="framer-18jo8ov" data-border="true" data-framer-name="Таблица">
                <div className="framer-1i6rf43" data-border="true" data-framer-name="Заголовки">
                  <div className="framer-149c15t" data-framer-name="Запчасть">
                    <div className="framer-1gzs4z5" data-framer-name="Запчасть" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Запчасть</p>
                    </div>
                  </div>
                  <div className="framer-1tsv5ih" data-framer-name="Количество">
                    <div className="framer-gua0a4" data-framer-name="Количество" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Количество</p>
                    </div>
                  </div>
                  <div className="framer-1ie363y" data-framer-name="Цена на момент установки">
                    <div className="framer-d36ng1" data-framer-name="Цена на момент установки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Цена на момент установки</p>
                    </div>
                  </div>
                  <div className="framer-1qvx80r" data-framer-name="Дата установки">
                    <div className="framer-61o6u9" data-framer-name="Дата установки" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto">Дата установки</p>
                    </div>
                  </div>
                  <div className="framer-kyw7jm" data-framer-name="Удаление строки"></div>
                </div>
                {parts.map((part, index) => (
                  <div key={`${part.part_id}-${index}`} className="framer-1gkz8o5" data-border="true" data-framer-name="Строка данных">
                    <div className="framer-181ld7r" data-framer-name="Запчасть">
                      <div className="framer-4x47uw" data-framer-name={part.name} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{part.name}{part.article ? ` (${part.article})` : ''}</p>
                      </div>
                    </div>
                    <div className="framer-zz2knb" data-framer-name="Количество">
                      <div className="framer-1efi36l" data-framer-name={String(part.qty)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{part.qty}</p>
                      </div>
                    </div>
                    <div className="framer-hzireo" data-framer-name="Цена на момент установки">
                      <div className="framer-hki372" data-framer-name={rub(part.price)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{rub(part.price)}</p>
                      </div>
                    </div>
                    <div className="framer-1awcqx1" data-framer-name="Дата установки">
                      <div className="framer-1h2k8ss" data-framer-name={formatDateOnly(part.installed_on)} data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">{formatDateOnly(part.installed_on)}</p>
                      </div>
                    </div>
                    <div className="framer-p76fki" data-framer-name="Удаление строки">
                      <img className="framer-i40Z4 framer-pexx3e" data-framer-name="Trash" src="/images/trash-red.svg" width="24" height="24" alt="Trash" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="framer-a26nx6" data-border="true" data-framer-name="Установить запчасть">
                <img className="framer-K11hZ framer-bh1w1h" data-framer-name="Plus" src="/images/plus-blue.svg" width="24" height="24" alt="Plus" />
                <div className="framer-1meq6ne" data-framer-name="Установить запчасть" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#1677FF" }}>
                    <span style={{ "--framer-text-color": "#1677FF" }} className="framer-text">Установить запчасть</span>
                  </p>
                </div>
              </div>
              <div className="framer-3kskzf" data-framer-name="Добавление запчасти">
                <div className="framer-12gfh31" data-framer-name="Запчасть">
                  <div className="framer-1hax3u1" data-framer-name="Подпись">
                    <div className="framer-107mlco" data-framer-name="Запчасть" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Запчасть</p>
                    </div>
                  </div>
                  <div className="framer-gm1hvl" data-border="true" data-framer-name="Поле">
                    <img className="framer-rjFuH framer-dqf572" data-framer-name="Chevron Down" src="/images/chevron-down-gray.svg" width="24" height="24" alt="Chevron Down" />
                  </div>
                  <div className="framer-zysjye" data-border="true" data-framer-name="Раскрытый список">
                    <div className="framer-f6hbrn" data-framer-name="Аккумулятор Redmi Note 12">
                      <div className="framer-2wns2t" data-framer-name="Аккумулятор Redmi Note 12" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(191, 191, 191)" }}>
                          <span style={{ "--framer-text-color": "rgb(191, 191, 191)" }} className="framer-text">Аккумулятор Apple Watch Series 8</span>
                        </p>
                      </div>
                      <div className="framer-1ekwlsr" data-framer-name="Уже в заявке">
                        <div className="framer-11lfjay" data-framer-name="уже в заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                          <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                            <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">уже в заявке</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-1o5lhj1" data-framer-name="Разъём USB Type-C">
                      <div className="framer-q05xab" data-framer-name="Разъём USB Type-C" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(191, 191, 191)" }}>
                          <span style={{ "--framer-text-color": "rgb(191, 191, 191)" }} className="framer-text">Аккумулятор Galaxy S22</span>
                        </p>
                      </div>
                      <div className="framer-1qmfk2x" data-framer-name="Уже в заявке">
                        <div className="framer-1cp896s" data-framer-name="уже в заявке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                          <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "rgb(140, 140, 140)" }}>
                            <span style={{ "--framer-text-color": "rgb(140, 140, 140)" }} className="framer-text">нет в наличии</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="framer-bx9aql" data-framer-name="Дисплей iPhone 13 (ориг.) — остаток 3 (3 200 ₽)">
                      <div className="framer-8ehadr" data-framer-name="Дисплей iPhone 13 (ориг.) — остаток 3 (3 200 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Дисплейный модуль iPhone 13 (OLED) — остаток 2 (12 500 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-13cjywg" data-framer-name="Аккумулятор iPhone 13 — остаток 10 (1 800 ₽)">
                      <div className="framer-11vo043" data-framer-name="Аккумулятор iPhone 13 — остаток 10 (1 800 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Аккумулятор iPhone 13 — остаток 4 (3 100 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-fb1ozm" data-framer-name="Кейс AirPods Pro 2 — остаток 6 (1 900 ₽)">
                      <div className="framer-1j8xc7p" data-framer-name="Кейс AirPods Pro 2 — остаток 6 (1 900 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Клавиатура ThinkPad T480, русская раскладка — остаток 1 (2 800 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-wwdi48" data-framer-name="Клавиатура ThinkPad T480 — остаток 2 (2 600 ₽)">
                      <div className="framer-yqoudx" data-framer-name="Клавиатура ThinkPad T480 — остаток 2 (2 600 ₽)" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "rgb(38, 38, 38)" }}>
                          <span style={{ "--framer-text-color": "rgb(38, 38, 38)" }} className="framer-text">Шлейф разъёма зарядки AirPods Pro 2 (левый) — остаток 3 (900 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-1nu6qq" data-framer-name="Вариант запчасти">
                      <div className="framer-v6tz77" data-framer-name="Запчасть" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                          <span style={{ "--framer-text-color": "#262626" }} className="framer-text">Стекло экрана iPad Air 4 — остаток 2 (4 200 ₽)</span>
                        </p>
                      </div>
                    </div>
                    <div className="framer-1cax2d" data-framer-name="Вариант запчасти">
                      <div className="framer-1y3ys8m" data-framer-name="Запчасть" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                        <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                          <span style={{ "--framer-text-color": "#262626" }} className="framer-text">Защитное стекло универсальное (в подарок к ремонту) — остаток 15 (0 ₽)</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="framer-1s81j5e" data-framer-name="Количество">
                  <div className="framer-1bkoyda" data-framer-name="Подпись">
                    <div className="framer-fi9yao" data-framer-name="Количество" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Количество</p>
                    </div>
                  </div>
                  <div className="framer-pz5ts3" data-border="true" data-framer-name="Поле">
                    <div className="framer-v5r0jv" data-framer-name="1" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                        <span style={{ "--framer-text-color": "#262626" }} className="framer-text">1</span>
                      </p>
                    </div>
                  </div>
                  <div className="framer-edr8c6" data-framer-name="остаток на складе указан в списке" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                      <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">остаток на складе указан в списке</span>
                    </p>
                  </div>
                </div>
                <div className="framer-emxts4" data-framer-name="Цена">
                  <div className="framer-1fczjzr" data-framer-name="Подпись">
                    <div className="framer-grtd6o" data-framer-name="Цена" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto">Цена</p>
                    </div>
                  </div>
                  <div className="framer-1koslf6" data-border="true" data-framer-name="Поле">
                    <div className="framer-1qjj84p" data-framer-name="—" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                      <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                        <span style={{ "--framer-text-color": "#262626" }} className="framer-text">—</span>
                      </p>
                    </div>
                  </div>
                  <div className="framer-amrp20" data-framer-name="подставляется со склада" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                    <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-color": "#8C8C8C" }}>
                      <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">подставляется со склада</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="framer-186g82p" data-framer-name="Запчасти: 2 750 ₽" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-alignment": "right" }}>{`Запчасти: ${rub(order?.totals.parts_total)}`}</p>
              </div>
            </div>
            <div className="framer-162epx3" data-framer-name="Предоплата" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
              <p className="framer-text framer-styles-preset-1tx4jm7" data-styles-preset="ifSD1EzMc" dir="auto" style={{ "--framer-text-alignment": "right", "--framer-text-color": "#8C8C8C" }}>
                <span style={{ "--framer-text-color": "#8C8C8C" }} className="framer-text">{Number(order?.totals.paid_total ?? 0) > 0
  ? `Внесено предоплаты: ${rub(order?.totals.paid_total)}` + (lastPayment(order) ? ` (${lastPayment(order).payment_method}, ${formatDateOnly(lastPayment(order).paid_at)})` : '')
  : 'Предоплата не внесена'}</span>
              </p>
            </div>
            <div className="framer-14r4iqf" data-border="true" data-framer-name="Итог и сохранение">
              <div className="framer-14m8cwe repair-clickable" data-framer-name="Сохранить" role="button" tabIndex={0} onClick={onSave}>
                <div className="framer-y35omx" data-framer-name="Сохранить" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#FFFFFF" }}>
                    <span style={{ "--framer-text-color": "#FFFFFF" }} className="framer-text">Сохранить</span>
                  </p>
                </div>
              </div>
              <a className="framer-1s26nma framer-1d70v6f" data-border="true" data-framer-name="Отмена" href="/">
                <div className="framer-2mfe9t" data-framer-name="Отмена" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                  <p className="framer-text framer-styles-preset-2ycckl" data-styles-preset="dF6yQQ7iG" dir="auto" style={{ "--framer-text-color": "#262626" }}>
                    <span style={{ "--framer-text-color": "#262626" }} className="framer-text">Отмена</span>
                  </p>
                </div>
              </a>
              <div className="framer-808oum" data-framer-name="Итого по заявке: 9 050 ₽" data-framer-component-type="RichTextContainer" style={{ transform: "none" }}>
                <p dir="auto" style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600", "--framer-line-height": "1.5em", "--framer-text-alignment": "right" }} className="framer-text">
                  <span style={{ "--font-selector": "SW50ZXItU2VtaUJvbGQ=", "--framer-font-family": "\"Inter\"", "--framer-font-size": "18px", "--framer-font-style": "normal", "--framer-font-variation-axes": "normal", "--framer-font-weight": "600" }} className="framer-text">{`Итого по заявке: ${rub(totalWorksParts(order))}`}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="overlay"></div>
    </div>
  );
}
