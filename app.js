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
const currentMonth = get("date").value.slice(0,7)
get("month").value = currentMonth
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

const budgetKey = () => "pocket.budget.v1." + get("month").value

get("budgetForm").onsubmit = event => {
  event.preventDefault()
  const cents = Math.round(get("limit").valueAsNumber * 100)
  try {
    localStorage.setItem(budgetKey(), String(cents))
  } catch {
    alert("Could not save budget. Check browser storage.")
    return
  }
  render()
}

function renderBudget(total) {
  const limit = Number(localStorage.getItem(budgetKey()))
  get("limit").value = limit ? (limit / 100).toFixed(2) : ""
  get("usage").hidden = !limit
  if (!limit) return

  const meter = get("meter")
  meter.max = limit
  meter.value = Math.min(total, limit)
  meter.className = total >= limit ? "red" : total * 4 >= limit * 3 ? "yellow" : "green"
  const percent = Math.floor(total * 100 / limit)
  const remaining = total > limit
    ? "Over budget by " + money(total - limit)
    : money(limit - total) + " left"
  get("balance").textContent = remaining + " · " + percent + "% of " + money(limit) + " used"
}

function render() {
  const visible = entries.filter(e => e.date.slice(0,7) === get("month").value)
    .sort((a,b) => b.date.localeCompare(a.date))
  const total = visible.reduce((sum,e) => sum + e.cents, 0)
  get("total").textContent = money(total)
  renderBudget(total)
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

get("month").onchange = () => {
  if (!get("month").value) get("month").value = currentMonth
  render()
}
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
