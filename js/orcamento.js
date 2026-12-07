const STORAGE_SEQ_KEY = 'sos_tartari_orcamento_seq';
const WHATSAPP_NUMERO = '5511966163300';

function gerarNumeroSequencial() {
  const atual = parseInt(localStorage.getItem(STORAGE_SEQ_KEY) || '0', 10);
  const proximo = atual + 1;
  localStorage.setItem(STORAGE_SEQ_KEY, String(proximo));
  return '#' + String(proximo).padStart(4, '0');
}

document.getElementById('data-atual').innerText = new Date().toLocaleDateString('pt-BR');
document.getElementById('num-orcamento').innerText = gerarNumeroSequencial();

function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function adicionarLinha(descricao = '', qtd = 1, valor = 0) {
  const tbody = document.getElementById('itens-body');
  const tr = document.createElement('tr');

  tr.innerHTML = `
    <td><input type="text" class="item-desc" value="${descricao}" placeholder="Ex: Formatação + Otimização, SSD 480GB..."></td>
    <td><input type="number" class="item-qtd" value="${qtd}" min="1" oninput="calcularTotais()"></td>
    <td><input type="number" class="item-valor" value="${valor}" min="0" step="0.01" oninput="calcularTotais()"></td>
    <td class="item-total-txt">R$ 0,00</td>
    <td class="actions-col"><button type="button" class="btn-remove" onclick="removerLinha(this)" title="Remover item">✕</button></td>
  `;

  tbody.appendChild(tr);
  calcularTotais();
}

function removerLinha(btn) {
  btn.closest('tr').remove();
  calcularTotais();
}

function limparOrcamento() {
  document.getElementById('itens-body').innerHTML = '';
  document.getElementById('desconto').value = 0;
  adicionarLinha('', 1, 0);
}

function calcularTotais() {
  const linhas = document.querySelectorAll('#itens-body tr');
  let subtotal = 0;

  linhas.forEach(linha => {
    const qtd = Math.max(0, parseFloat(linha.querySelector('.item-qtd').value) || 0);
    const valor = Math.max(0, parseFloat(linha.querySelector('.item-valor').value) || 0);
    const totalItem = qtd * valor;

    linha.querySelector('.item-total-txt').innerText = formatarMoeda(totalItem);
    subtotal += totalItem;
  });

  const desconto = Math.max(0, parseFloat(document.getElementById('desconto').value) || 0);
  const totalGeral = Math.max(0, subtotal - desconto);

  document.getElementById('subtotal').innerText = formatarMoeda(subtotal);
  document.getElementById('total-geral').innerText = formatarMoeda(totalGeral);
}

function enviarWhatsApp() {
  const cliente = document.getElementById('cliente').value.trim() || 'Cliente';
  const equipamento = document.getElementById('equipamento').value.trim() || 'Equipamento';
  const numOrcamento = document.getElementById('num-orcamento').innerText;
  const subtotalTxt = document.getElementById('subtotal').innerText;
  const descontoVal = Math.max(0, parseFloat(document.getElementById('desconto').value) || 0);
  const total = document.getElementById('total-geral').innerText;
  const garantia = document.getElementById('garantia').value;

  let mensagem = `⚡ *TARTARI SOS INFORMÁTICA* ⚡\n`;
  mensagem += `📑 *Orçamento (${numOrcamento})*\n\n`;
  mensagem += `👤 *Cliente:* ${cliente}\n`;
  mensagem += `💻 *Equipamento:* ${equipamento}\n\n`;
  mensagem += `🛠️ *Serviços / Peças:*\n`;

  const linhas = document.querySelectorAll('#itens-body tr');
  let temItem = false;
  linhas.forEach(linha => {
    const desc = linha.querySelector('.item-desc').value.trim();
    const qtd = Math.max(0, parseFloat(linha.querySelector('.item-qtd').value) || 0);
    const valor = Math.max(0, parseFloat(linha.querySelector('.item-valor').value) || 0);
    if (desc) {
      temItem = true;
      mensagem += `• ${qtd}x ${desc} - ${formatarMoeda(qtd * valor)}\n`;
    }
  });

  if (!temItem) {
    mensagem += `• Avaliação técnica / Orçamento sob consulta\n`;
  }

  mensagem += `\n📊 *Subtotal:* ${subtotalTxt}`;
  if (descontoVal > 0) {
    mensagem += `\n🏷️ *Desconto:* ${formatarMoeda(descontoVal)}`;
  }
  mensagem += `\n💰 *Total:* ${total}`;
  mensagem += `\n🛡️ *Garantia:* ${garantia}\n\n`;
  mensagem += `Olá! Gostaria de confirmar ou tirar dúvidas sobre este orçamento.`;

  const url = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, '_blank');
}

// Carrega com 2 linhas iniciais de exemplo
adicionarLinha('Limpeza Técnica Preventiva + Troca de Pasta Térmica', 1, 120);
adicionarLinha('SSD Kingston 480GB', 1, 240);
