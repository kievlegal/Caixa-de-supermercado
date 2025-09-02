// Base de dados de produtos
const products = {
  "001": { name: "Arroz Branco 5kg", price: 25.9 },
  "002": { name: "Feijão Preto 1kg", price: 8.5 },
  "003": { name: "Açúcar Cristal 1kg", price: 4.2 },
  "004": { name: "Óleo de Soja 900ml", price: 6.8 },
  "005": { name: "Macarrão Espaguete 500g", price: 3.45 },
  "006": { name: "Leite Integral 1L", price: 4.9 },
  "007": { name: "Pão de Forma", price: 5.6 },
  "008": { name: "Ovos Brancos 12un", price: 12.3 },
  "009": { name: "Banana Prata 1kg", price: 6.2 },
  "010": { name: "Tomate 1kg", price: 8.9 },
  "011": { name: "Cebola 1kg", price: 4.5 },
  "012": { name: "Batata 1kg", price: 5.8 },
  "013": { name: "Refrigerante Cola 2L", price: 7.9 },
  "014": { name: "Água Mineral 1.5L", price: 2.8 },
  "015": { name: "Sabão em Pó 1kg", price: 12.9 },
}

// Estado da aplicação
let cart = []
let selectedPaymentMethod = null
let saleNumber = 1

// Elementos DOM
const productCodeInput = document.getElementById("product-code")
const addProductBtn = document.getElementById("add-product-btn")
const cartItemsContainer = document.getElementById("cart-items")
const subtotalElement = document.getElementById("subtotal")
const totalElement = document.getElementById("total")
const paymentBtns = document.querySelectorAll(".payment-btn")
const moneyInputDiv = document.getElementById("money-input")
const moneyReceivedInput = document.getElementById("money-received")
const changeAmountDiv = document.getElementById("change-amount")
const finalizeSaleBtn = document.getElementById("finalize-sale")
const receiptModal = document.getElementById("receipt-modal")

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  productCodeInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      addProduct()
    }
  })

  addProductBtn.addEventListener("click", addProduct)

  document.getElementById("clear-code").addEventListener("click", () => {
    productCodeInput.value = ""
    productCodeInput.focus()
  })

  document.getElementById("remove-last").addEventListener("click", removeLastItem)

  paymentBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      selectPaymentMethod(this.dataset.method)
    })
  })

  moneyReceivedInput.addEventListener("input", calculateChange)
  finalizeSaleBtn.addEventListener("click", finalizeSale)

  document.getElementById("new-sale").addEventListener("click", newSale)
  document.getElementById("cancel-sale").addEventListener("click", cancelSale)

  document.getElementById("print-receipt").addEventListener("click", printReceipt)
  document.getElementById("close-modal").addEventListener("click", closeModal)

  // Focar no input ao carregar
  productCodeInput.focus()
})

function addProduct() {
  const code = productCodeInput.value.trim()

  if (!code) {
    alert("Digite um código de produto!")
    return
  }

  const product = products[code]

  if (!product) {
    alert("Produto não encontrado! Código: " + code)
    productCodeInput.value = ""
    productCodeInput.focus()
    return
  }

  // Verificar se o produto já está no carrinho
  const existingItem = cart.find((item) => item.code === code)

  if (existingItem) {
    existingItem.quantity += 1
    existingItem.total = existingItem.quantity * existingItem.price
  } else {
    cart.push({
      code: code,
      name: product.name,
      price: product.price,
      quantity: 1,
      total: product.price,
    })
  }

  updateCartDisplay()
  updateTotals()
  productCodeInput.value = ""
  productCodeInput.focus()
}

function removeLastItem() {
  if (cart.length > 0) {
    cart.pop()
    updateCartDisplay()
    updateTotals()
  }
}

function updateCartDisplay() {
  cartItemsContainer.innerHTML = ""

  cart.forEach((item, index) => {
    const cartItem = document.createElement("div")
    cartItem.className = "cart-item"
    cartItem.innerHTML = `
            <span>${item.name}</span>
            <span>${item.quantity}</span>
            <span>R$ ${item.price.toFixed(2).replace(".", ",")}</span>
            <span>R$ ${item.total.toFixed(2).replace(".", ",")}</span>
        `

    cartItem.addEventListener("click", () => {
      if (confirm("Remover este item?")) {
        cart.splice(index, 1)
        updateCartDisplay()
        updateTotals()
      }
    })

    cartItemsContainer.appendChild(cartItem)
  })
}

function updateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0)

  subtotalElement.textContent = `R$ ${subtotal.toFixed(2).replace(".", ",")}`
  totalElement.textContent = `R$ ${subtotal.toFixed(2).replace(".", ",")}`

  // Habilitar/desabilitar botão de finalizar
  finalizeSaleBtn.disabled = cart.length === 0 || !selectedPaymentMethod
}

function selectPaymentMethod(method) {
  selectedPaymentMethod = method

  // Atualizar visual dos botões
  paymentBtns.forEach((btn) => {
    btn.classList.remove("selected")
  })

  document.querySelector(`[data-method="${method}"]`).classList.add("selected")

  // Mostrar/esconder input de dinheiro
  if (method === "dinheiro") {
    moneyInputDiv.style.display = "block"
    moneyReceivedInput.focus()
  } else {
    moneyInputDiv.style.display = "none"
    changeAmountDiv.innerHTML = ""
  }

  updateTotals()
}

function calculateChange() {
  const total = cart.reduce((sum, item) => sum + item.total, 0)
  const received = Number.parseFloat(moneyReceivedInput.value) || 0
  const change = received - total

  if (received >= total && received > 0) {
    changeAmountDiv.innerHTML = `Troco: R$ ${change.toFixed(2).replace(".", ",")}`
    changeAmountDiv.style.display = "block"
  } else {
    changeAmountDiv.innerHTML = ""
    changeAmountDiv.style.display = "none"
  }
}

function finalizeSale() {
  if (cart.length === 0) {
    alert("Carrinho vazio!")
    return
  }

  if (!selectedPaymentMethod) {
    alert("Selecione uma forma de pagamento!")
    return
  }

  if (selectedPaymentMethod === "dinheiro") {
    const total = cart.reduce((sum, item) => sum + item.total, 0)
    const received = Number.parseFloat(moneyReceivedInput.value) || 0

    if (received < total) {
      alert("Valor recebido insuficiente!")
      return
    }
  }

  generateReceipt()
  receiptModal.style.display = "block"
}

function generateReceipt() {
  const now = new Date()
  const total = cart.reduce((sum, item) => sum + item.total, 0)
  const received = selectedPaymentMethod === "dinheiro" ? Number.parseFloat(moneyReceivedInput.value) || 0 : total
  const change = selectedPaymentMethod === "dinheiro" ? received - total : 0

  const receiptHTML = `
        <div class="receipt-header">
            <h2>SUPERMARKET LTDA</h2>
            <p>CNPJ: 12.345.678/0001-90</p>
            <p>Rua das Compras, 123 - Centro</p>
            <p>Tel: (11) 1234-5678</p>
            <hr>
            <p>CUPOM FISCAL</p>
            <p>Venda: ${saleNumber.toString().padStart(6, "0")}</p>
            <p>Data: ${now.toLocaleDateString("pt-BR")}</p>
            <p>Hora: ${now.toLocaleTimeString("pt-BR")}</p>
            <p>Operador: João Silva - Caixa: 001</p>
        </div>
        
        <div class="receipt-items">
            ${cart
              .map(
                (item) => `
                <div class="receipt-item">
                    <span>${item.name}</span>
                </div>
                <div class="receipt-item">
                    <span>${item.quantity} x R$ ${item.price.toFixed(2).replace(".", ",")}</span>
                    <span>R$ ${item.total.toFixed(2).replace(".", ",")}</span>
                </div>
            `,
              )
              .join("")}
        </div>
        
        <div class="receipt-total">
            <div class="receipt-item">
                <span>SUBTOTAL:</span>
                <span>R$ ${total.toFixed(2).replace(".", ",")}</span>
            </div>
            <div class="receipt-item">
                <span>TOTAL:</span>
                <span>R$ ${total.toFixed(2).replace(".", ",")}</span>
            </div>
            <br>
            <div class="receipt-item">
                <span>FORMA PAGAMENTO:</span>
                <span>${selectedPaymentMethod.toUpperCase()}</span>
            </div>
            ${
              selectedPaymentMethod === "dinheiro"
                ? `
                <div class="receipt-item">
                    <span>VALOR RECEBIDO:</span>
                    <span>R$ ${received.toFixed(2).replace(".", ",")}</span>
                </div>
                <div class="receipt-item">
                    <span>TROCO:</span>
                    <span>R$ ${change.toFixed(2).replace(".", ",")}</span>
                </div>
            `
                : ""
            }
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
            <p>OBRIGADO PELA PREFERÊNCIA!</p>
            <p>VOLTE SEMPRE!</p>
        </div>
    `

  document.getElementById("receipt").innerHTML = receiptHTML
}

function printReceipt() {
  const receiptContent = document.getElementById("receipt").innerHTML
  const printWindow = window.open("", "_blank")
  printWindow.document.write(`
        <html>
            <head>
                <title>Nota Fiscal</title>
                <style>
                    body { font-family: 'Courier New', monospace; margin: 20px; }
                    .receipt-item { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .receipt-header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 15px; }
                    .receipt-total { border-top: 2px solid #333; padding-top: 10px; margin-top: 15px; font-weight: bold; }
                </style>
            </head>
            <body>
                ${receiptContent}
            </body>
        </html>
    `)
  printWindow.document.close()
  printWindow.print()
}

function closeModal() {
  receiptModal.style.display = "none"
  newSale()
}

function newSale() {
  cart = []
  selectedPaymentMethod = null
  saleNumber++

  updateCartDisplay()
  updateTotals()

  // Reset payment methods
  paymentBtns.forEach((btn) => btn.classList.remove("selected"))
  moneyInputDiv.style.display = "none"
  moneyReceivedInput.value = ""
  changeAmountDiv.innerHTML = ""

  productCodeInput.focus()
}

function cancelSale() {
  if (cart.length > 0) {
    if (confirm("Tem certeza que deseja cancelar esta venda?")) {
      newSale()
    }
  }
}
