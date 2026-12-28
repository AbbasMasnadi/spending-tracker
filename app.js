const categories = {
  Entertainment: "#f0a8dc",
  Food: "#b5ee88",
  Transport: "#91ccff",
  Shopping: "#ffb48e",
  Bills: "#c7b1ff",
  Other: "#ffdf75"
}

const get = id => document.getElementById(id)
const money = cents => (cents / 100).toLocaleString("en-US", {
  style: "currency", currency: "USD"
})
const key = "pocket.expenses.v1"
let entries = JSON.parse(localStorage.getItem(key) || "[]")
const today = new Date()
get("date").value = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10)
get("month").value = get("date").value.slice(0,7)
for (const name of Object.keys(categories)) get("category").add(new Option(name, name))

function add(parent, tag, text = "") {
  const element = document.createElement(tag)
  element.textContent = text
  parent.append(element)
  return element
}

function save(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    alert("Could not save. Check browser storage.")
    return false
  }
  entries = next
  render()
  return true
}

function render() {
  const visible = entries.filter(e => e.date.slice(0,7) === get("month").value)
    .sort((a,b) => b.date.localeCompare(a.date))
  const total = visible.reduce((sum,e) => sum + e.cents, 0)
  get("total").textContent = money(total)
  const list = get("list")
  list.replaceChildren()
  get("bar").replaceChildren()
  get("breakdown").replaceChildren()
  if (!visible.length) {
    add(list, "p", "No expenses this month. Add your first one to see it here.")
    get("breakdown").textContent = "Your category breakdown will appear here."
  }
  for (const [name,color] of Object.entries(categories)) {
    const sum = visible.reduce((s,e) => e.category === name ? s + e.cents : s, 0)
    if (!sum) continue
    const segment = add(get("bar"),"div")
    segment.style.background = color
    segment.style.width = (100 * sum / total) + "%"
    add(get("breakdown"),"span",name + "  " + money(sum)).style.setProperty("--dot",color)
  }
  for (const e of visible) {
    const row = add(list,"div")
    const detail = add(row,"div",e.item)
    add(detail,"small",e.category + " · " + e.date)
    add(row,"strong",money(e.cents))
    const remove = add(row,"button","×")
    remove.title = "Delete " + e.item
    remove.onclick = () => {
      if (confirm("Delete " + e.item + "?")) save(entries.filter(x => x !== e))
    }
  }
}

get("month").onchange = render
get("expense").onsubmit = event => {
  event.preventDefault()
  const date = get("date").value
  const entry = { date, item: get("item").value.trim(), category: get("category").value,
    cents: Math.round(get("amount").valueAsNumber * 100) }
  get("month").value = date.slice(0,7)
  if (save([entry,...entries])) {
    get("item").value = get("amount").value = ""
    get("item").focus()
  }
}
render()
