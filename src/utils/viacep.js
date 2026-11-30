export function normalizeCepDigits(cep = "") {
  return String(cep).replace(/\D/g, "").slice(0, 8);
}

export function formatCep(cep = "") {
  const digits = normalizeCepDigits(cep);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

/**
 * Consulta o serviço público ViaCEP quando houver exatamente 8 dígitos.
 * Mantém falha não bloqueante para não impedir preenchimento manual offline.
 */
export async function fetchAddressByCep(cep, { signal } = {}) {
  const digits = normalizeCepDigits(cep);
  if (digits.length !== 8) {
    throw new Error("Informe um CEP válido com 8 dígitos.");
  }

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error("Não foi possível consultar o CEP no momento.");
  }

  const data = await response.json();
  if (data?.erro) {
    throw new Error("CEP não encontrado.");
  }

  return {
    cep: formatCep(digits),
    address: [data.logradouro, data.bairro].filter(Boolean).join(" - "),
    city: data.localidade || "",
    state: data.uf || "",
  };
}
