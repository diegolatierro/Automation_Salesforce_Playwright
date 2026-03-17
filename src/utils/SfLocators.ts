/**
 * SfLocators.ts
 *
 * ÚNICA fuente de verdad para todos los selectores de Salesforce Lightning.
 *
 * Cuando SF actualiza su markup (lo hace frecuentemente), solo editás este
 * archivo y todos los page objects se actualizan automáticamente.
 *
 * Organización:
 *  - GLOBAL     → aplica a cualquier objeto SF (spinner, toast, modal, etc.)
 *  - FORM       → campos de formulario genéricos
 *  - LIST       → list views
 *  - RECORD     → record detail pages
 *  - Por objeto → Lead, Contact, Account, Opportunity, Case
 */

export const SfLocators = {

  // ── Global Lightning UI ─────────────────────────────────────────────────

  GLOBAL: {
    /** Spinner de carga global de Lightning */
    spinner: '.slds-spinner_container, lightning-spinner',

    /** Header global — indica que Lightning cargó correctamente */
    appLauncher: '.appLauncher, .slds-global-header, [data-id="AppLauncher"]',

    /** Toasts de éxito */
    successToast: '.slds-notify--toast.slds-theme--success, .slds-theme_success',
    toastCloseBtn: '.slds-notify__close',

    /** Botón genérico por label (New, Save, Edit, Delete, etc.) */
    buttonByLabel: (label: string) =>
      `button:text-is("${label}"), a:text-is("${label}"), button[title="${label}"]`,

    /** Div genérico por label (New, Save, Edit, Delete, etc.) */
    divByLabel: (label: string) =>
      `div:text-is("${label}"), a:text-is("${label}")`,

    /** Botón de confirm en dialogs de borrado */
    deleteConfirm: '[title="Delete"], button:text-is("Delete")',
  },

  // ── Login ───────────────────────────────────────────────────────────────

  LOGIN: {
    username: '#username',
    password: '#password',
    submitBtn: '#Login',
    verificationCode: '#emc, input[name="verification_code"]',
  },

  // ── Modal (New record / Edit record) ────────────────────────────────────

  MODAL: {
    container: '.slds-modal__container, lightning-modal-base',
  },

  // ── Formularios Lightning ───────────────────────────────────────────────

  FORM: {
    /**
     * Input dentro de un campo por su data-field-id.
     * Ejemplo: FORM.fieldInput('LastName') → '[data-field-id="LastName"] input'
     */
    fieldInput: (apiName: string) => `input[name="${apiName}"]`,
    fieldTextarea: (apiName: string) => `//div[contains(@data-target-selection-name,"${apiName}")]//textarea`,

    /** Combobox (picklist) button por label visible */
    picklistBtn: (label: string) =>
      `lightning-combobox:has(label:text-is("${label}")) button[aria-haspopup="listbox"],` +
      `lightning-base-combobox:has(label:text-is("${label}")) button[aria-haspopup="listbox"]`,

    /** Opción dentro de un dropdown de picklist abierto */
    picklistOption: (value: string) =>
      `lightning-base-combobox-item[data-value="${value}"],` +
      `.slds-listbox__option[data-value="${value}"],` +
      `.slds-media__body:text-is("${value}")`,

    /** Input de un lookup field por label */
    lookupInput: (label: string) =>
      `lightning-lookup:has(label:text-is("${label}")) input,` +
      `records-lookup:has(label:text-is("${label}")) input`,

    /** Opción en el dropdown de un lookup */
    lookupOption: (text: string) =>
      `.slds-listbox__option:has-text("${text}")`,
  },

  // ── Record detail ────────────────────────────────────────────────────────

  RECORD: {
    /** Valor de un campo en la vista de detalle */
    fieldValue: (apiName: string) =>
      `//records-record-layout-item[@field-label="${apiName}"]//lightning-formatted-text`,

    /** Número de teléfono formateado */
    fieldPhone: (apiName: string) =>
      `[data-field-id="${apiName}"] lightning-formatted-phone`,

    /** Actions menu ("...") en el header del record */
    actionsMenu: "//li[contains(@class,'overflow') and @role='presentation']",

    /** Opción dentro del actions menu abierto */
    actionOption: (label: string) =>
      `.slds-dropdown__list >> text="${label}"`,

    /** Path de stages (Opportunity, Lead) */
    stagePathItem: (stageName: string) =>
      `[data-path-item][title="${stageName}"], .slds-path__item[title="${stageName}"]`,

    stagePathActive: '.slds-path__item.slds-is-current, [data-path-item].slds-is-current',

    markStageComplete: 'button:text-is("Mark Stage as Complete")',

    detailsTab: "//div[contains(@class,'lafPageHost')]//a[@id='detailTab__item']",

  },

  // ── List view ────────────────────────────────────────────────────────────

  LIST: {
    newBtn: 'a:has-text("New"), button:has-text("New")',
    searchBox: 'input[placeholder*="Search"]',

    /** Fila de la tabla que contiene cierto texto */
    rowContaining: (text: string) => `tr:has-text("${text}")`,
  },

  // ── Related lists ────────────────────────────────────────────────────────

  RELATED: {
    /** Contenedor de una related list por su título */
    listContainer: (title: string) =>
      `lst-related-list-single-container:has-text("${title}"),` +
      `records-related-list:has-text("${title}"),` +
      `lst-related-list-quick-link:has-text("${title}")`,

    /** Link de nombre en una fila de related list */
    recordLink: 'a[data-refid="recordId"]',

    newBtnInList: 'button:text-is("New"), a:text-is("New"), div:text-is("New")',
  },

  // ── Activity panel ───────────────────────────────────────────────────────

  ACTIVITY: {
    emailBtn: '[title="Email"], button:text-is("Email")',
    logCallBtn: '[title="Log a Call"], button:text-is("Log a Call")',
    subjectInput: '[placeholder="Subject"]',
    bodyEditor: '.slds-rich-text-editor__textarea, [data-id="emailBody"]',
    sendBtn: 'button:text-is("Send")',
    activityItem: '.activityItem, [data-aura-class="forceActivityItem"]',
  },

  // ── Objetos específicos ──────────────────────────────────────────────────
  // Los field API names de SF son estables — solo cambian si el admin los renombra.
  // Si cambia un field name, lo actualizás acá y se propaga a todos los tests.

  LEAD: {
    fields: {
      firstName:   'FirstName',
      lastName:    'LastName',
      company:     'Company',
      email:       'Email',
      phone:       'Phone',
      status:      'Status',
      leadSource:  'LeadSource',
    },
    picklists: {
      leadSource: 'Lead Source',
      status:     'Lead Status',
    },
    convertBtn: '[title="Convert"], button:text-is("Convert")',
    convertConfirm: 'input[value="Convert"], button:text-is("Convert")',
  },

  CONTACT: {
    fields: {
      firstName:  'FirstName',
      lastName:   'LastName',
      email:      'Email',
      phone:      'Phone',
      title:      'Title',
      department: 'Department',
    },
    lookups: {
      accountName: 'Account Name',
    },
  },

  ACCOUNT: {
    fields: {
      name:              'Name',
      phone:             'Phone',
      website:           'Website',
      numberOfEmployees: 'NumberOfEmployees',
      description:       'Description',
    },
    picklists: {
      industry: 'Industry',
      type:     'Type',
    },
  },

  OPPORTUNITY: {
    fields: {
      name:        'Name',
      closeDate:   'CloseDate',
      amount:      'Amount',
      description: 'Description',
    },
    picklists: {
      stage: 'Stage',
      type:  'Type',
    },
    lookups: {
      accountName: 'Account Name',
    },
  },

  CASE: {
    fields: {
      subject:          'Subject',
      description:      'Description',
      internalComments: 'Comments',
      commentBody:      'CommentBody',
    },
    picklists: {
      status:   'Status',
      priority: 'Priority',
      origin:   'Case Origin',
      type:     'Type',
    },
    lookups: {
      accountName:  'Account Name',
      contactName:  'Contact Name',
    },
    displayFields: {
      caseNumber: 'CaseNumber',
      status:     'Status',
      priority:   'Priority',
    },
    isPublishedCheckbox: '[data-field-id="IsPublished"] input[type="checkbox"]',
  },
} as const;
