import React, { useEffect, useState } from "react";
import { Bar, Pie, Line } from "react-chartjs-2";
import { Chart, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, TimeScale } from "chart.js";
import { AppLayout } from "../components/layout/AppLayout";

import 'chartjs-adapter-date-fns';

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement, TimeScale);

export default function Relatorios() {
  const [families, setFamilies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/api/families")
      .then((res) => res.json())
      .then((data) => {
        setFamilies(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Erro ao buscar famílias");
        setLoading(false);
      });
  }, []);

  // 1. Famílias por bairro (Barra)
  const bairroMap: Record<string, number> = {};
  families.forEach(fam => {
    const bairro = fam.neighborhood || "Não informado";
    bairroMap[bairro] = (bairroMap[bairro] || 0) + 1;
  });
  const bairros = Object.keys(bairroMap);
  const familiasPorBairro = Object.values(bairroMap);

  const dataBairro = {
    labels: bairros,
    datasets: [
      {
        label: "Famílias",
        data: familiasPorBairro,
        backgroundColor: "#2563eb",
      },
    ],
  };
  const optionsBairro = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Famílias por Bairro" },
    },
  };

  // 2. Pessoas cadastradas com TEA (Pizza)
  let totalPessoas = 0;
  let totalTEA = 0;
  families.forEach(fam => {
    if (Array.isArray(fam.members)) {
      fam.members.forEach((m: any) => {
        totalPessoas++;
        if (m.hasAutism === true) totalTEA++;
      });
    }
  });
  const totalSemTEA = totalPessoas - totalTEA;
  const dataTEA = {
    labels: ["Com TEA", "Sem TEA"],
    datasets: [
      {
        data: [totalTEA, totalSemTEA],
        backgroundColor: ["#22c55e", "#f59e42"],
      },
    ],
  };
  const optionsTEA = {
    responsive: true,
    plugins: {
      legend: { display: true, position: 'bottom' as const },
      title: { display: true, text: "Distribuição TEA (Total de Pessoas)" },
    },
  };

  // 3. Evolução mensal de cadastros (Linha)
  const mesesMap: Record<string, number> = {};
  families.forEach(fam => {
    const d = fam.createdAt ? new Date(fam.createdAt) : null;
    if (d) {
      const mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      mesesMap[mes] = (mesesMap[mes] || 0) + 1;
    }
  });
  const meses = Object.keys(mesesMap).sort();
  const cadastrosPorMes = meses.map(m => mesesMap[m]);
  const dataEvolucao = {
    labels: meses,
    datasets: [
      {
        label: "Cadastros",
        data: cadastrosPorMes,
        borderColor: "#2563eb",
        backgroundColor: "#93c5fd",
        fill: true,
        tension: 0.3,
      },
    ],
  };
  const optionsEvolucao = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: true, text: "Evolução Mensal de Cadastros" },
    },
    scales: {
      x: { title: { display: true, text: "Mês" } },
      y: { title: { display: true, text: "Cadastros" }, beginAtZero: true },
    },
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto py-8 space-y-8">
        <h1 className="text-2xl font-bold mb-6">Relatórios</h1>
        <div className="bg-white rounded shadow p-4">
          {loading ? (
            <div>Carregando...</div>
          ) : error ? (
            <div className="text-red-600">{error}</div>
          ) : (
            <Bar data={dataBairro} options={optionsBairro} />
          )}
        </div>
        <div className="bg-white rounded shadow p-4">
          {loading ? null : error ? null : <Pie data={dataTEA} options={optionsTEA} />}
        </div>
        <div className="bg-white rounded shadow p-4">
          {loading ? null : error ? null : <Line data={dataEvolucao} options={optionsEvolucao} />}
        </div>
      </div>
    </AppLayout>
  );
}
