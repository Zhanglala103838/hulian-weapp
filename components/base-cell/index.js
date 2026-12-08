Component({
  externalClasses: [
    'custom-class',
    'title-class',
    'label-class',
    'value-class',
    'right-icon-class',
    'hover-class',
  ],

  options: {
    multipleSlots: true,
    styleIsolation: 'shared',
  },

  properties: {
    title: String,
    value: String,
    icon: String,
    size: String,
    label: String,
    center: {
      type: Boolean,
      value: true,
    },
    isLink: Boolean,
    required: Boolean,
    clickable: Boolean,
    titleWidth: String,
    customStyle: String,
    arrowDirection: String,
    useLabelSlot: Boolean,
    border: {
      type: Boolean,
      value: true,
    },
    titleStyle: String,
    url: String,
    linkType: {
      type: String,
      value: 'navigateTo',
    },
  },

  methods: {
    onClick(event) {
      this.triggerEvent('click', event.detail)
      const { url, linkType } = this.properties
      if (url && wx[linkType]) {
        wx[linkType]({ url })
      }
    },
  },
})
