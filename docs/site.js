const picker = document.querySelector('.picker-interactive')
const finishes = [...picker.querySelectorAll('input[name="finish"]')]
const artField = picker.querySelector('.art-field')
const art = artField.querySelector('select')
const colourNote = picker.querySelector('.colour-note')
const treatment = picker.querySelector('.treatment-name')
const storedChoice = 'kimberley-nail-finish'

const treatments = {
  none: 'Biab Manicure',
  colour: 'Biab with Gel Colour Over',
  some: 'Biab with Some Nail Art',
  full: 'Biab with Full Nail Art',
  extra: 'Biab XXXTRA Nail Art',
}

function readChoice() {
  try {
    const { finish, nailArt } = JSON.parse(sessionStorage.getItem(storedChoice)) ?? {}
    const previous = finishes.find((option) => option.value === finish)
    if (previous) previous.checked = true
    if ([...art.options].some((option) => option.value === nailArt)) art.value = nailArt
  } catch {
    // The guide still works if storage is unavailable.
  }
}

function updateTreatment() {
  const finish = finishes.find((option) => option.checked).value
  const nailArt = art.value
  const hasColour = finish === 'colour'
  artField.hidden = hasColour
  colourNote.hidden = !hasColour
  treatment.textContent = treatments[hasColour ? 'colour' : nailArt]
  try {
    sessionStorage.setItem(storedChoice, JSON.stringify({ finish, nailArt }))
  } catch {
    // The current selection remains visible.
  }
}

readChoice()
updateTreatment()
picker.addEventListener('change', updateTreatment)
picker.hidden = false
document.querySelector('.picker-static').hidden = true

const enquiry = document.querySelector('.enquiry')
const enquiryTitle = enquiry.querySelector('h2')
const draft = enquiry.querySelector('textarea')
const copy = enquiry.querySelector('.copy-draft')
const status = enquiry.querySelector('.copy-status')
let sourceLink

const courseNames = {
  gel: 'Gel Polish',
  efile: 'E-File',
  general: '',
}

for (const link of document.querySelectorAll('[data-course]')) {
  link.addEventListener('click', (event) => {
    if (typeof enquiry.showModal !== 'function' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    sourceLink = link
    const course = courseNames[link.dataset.course]
    enquiryTitle.textContent = course ? `Ask about ${course}` : 'Ask Kimberley'
    draft.value = course
      ? `Hi Kimberley! I’m interested in your ${course} course. Could you let me know your upcoming dates, the price and what I’d need to bring? Thanks!`
      : 'Hi Kimberley! I’m interested in training with you. Could you tell me which courses you’re currently running and how I can find out more? Thanks!'
    status.textContent = ''
    enquiry.showModal()
  })
}

copy.addEventListener('click', async () => {
  const text = draft.value
  try {
    await navigator.clipboard.writeText(text)
    if (enquiry.open && draft.value === text) status.textContent = 'Draft copied. You can paste it into Instagram.'
  } catch {
    if (!enquiry.open || draft.value !== text) return
    draft.focus()
    draft.select()
    status.textContent = 'The draft is selected. Use your device’s copy command.'
  }
})

enquiry.addEventListener('close', () => sourceLink?.focus())
