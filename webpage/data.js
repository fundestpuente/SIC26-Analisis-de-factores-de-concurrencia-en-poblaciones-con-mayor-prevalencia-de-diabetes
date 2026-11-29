// Resultados de main.ipynb (BRFSS 2015, 253,680 adultos).
// Para actualizar la página, cambia solo los valores de este archivo.
window.R2D2_DATA = {
  dataset: {
    rows: 253680,
    variables: 22,
    cases: 35346,
    basePrevalence: 13.93
  },

  // Índice de acumulación: hipertensión, colesterol alto, obesidad, dificultad para caminar, sedentarismo
  accumulation: {
    factors: ["Hipertensión", "Colesterol alto", "Obesidad (IMC ≥ 30)", "Dificultad para caminar", "Sedentarismo"],
    groups: [
      { n: 0, population: 61482, cases: 1397, prevalence: 2.27 },
      { n: 1, population: 68893, cases: 4595, prevalence: 6.67 },
      { n: 2, population: 60601, cases: 9053, prevalence: 14.94 },
      { n: 3, population: 38128, cases: 9978, prevalence: 26.17 },
      { n: 4, population: 18653, cases: 7223, prevalence: 38.72 },
      { n: 5, population: 5923, cases: 3100, prevalence: 52.34 }
    ],
    threePlus: { pctPopulation: 24.7, pctCases: 57.4 }
  },

  byBmi: [
    { label: "Bajo peso", prevalence: 5.4 },
    { label: "Normal", prevalence: 5.7 },
    { label: "Sobrepeso", prevalence: 11.4 },
    { label: "Obesidad I", prevalence: 19.2 },
    { label: "Obesidad II–III", prevalence: 29.9 }
  ],

  byAge: {
    labels: ["18–24", "25–29", "30–34", "35–39", "40–44", "45–49", "50–54", "55–59", "60–64", "65–69", "70–74", "75–79", "80+"],
    prevalence: [1.4, 1.8, 2.8, 4.5, 6.5, 8.8, 11.7, 13.8, 17.2, 20.4, 21.8, 21.3, 18.5]
  },

  byIncome: {
    labels: ["<10", "10–15", "15–20", "20–25", "25–35", "35–50", "50–75", "≥75"],
    prevalence: [24.3, 26.2, 22.3, 20.1, 17.4, 14.5, 12.2, 8.0]
  },

  byHighBp: { without: 6.0, with: 24.4, ratio: 4.05 },

  // Perfiles con hipertensión + colesterol alto + obesidad, por edad (n ≥ 500)
  topProfiles: [
    { age: "65–69", ageOrder: 10, population: 5650, cases: 2478, prevalence: 43.9, pctCases: 7.0 },
    { age: "70–74", ageOrder: 11, population: 4041, cases: 1759, prevalence: 43.5, pctCases: 5.0 },
    { age: "60–64", ageOrder: 9, population: 5257, cases: 2196, prevalence: 41.8, pctCases: 6.2 },
    { age: "75–79", ageOrder: 12, population: 2326, cases: 925, prevalence: 39.8, pctCases: 2.6 },
    { age: "80+", ageOrder: 13, population: 1616, cases: 610, prevalence: 37.7, pctCases: 1.7 },
    { age: "55–59", ageOrder: 8, population: 4293, cases: 1613, prevalence: 37.6, pctCases: 4.6 },
    { age: "50–54", ageOrder: 7, population: 2908, cases: 1078, prevalence: 37.1, pctCases: 3.0 }
  ],

  // Curva de cobertura: [% de población tamizada, % de casos detectados]
  gainCurve: [[0,0],[1,3.1],[2,6.3],[3,9.4],[4,12.5],[5,15.5],[6,18.5],[7,21.3],[8,24.0],[9,26.7],[10,29.4],[11,31.9],[12,34.2],[13,36.4],[14,38.4],[15,40.3],[16,42.2],[17,43.8],[18,45.5],[19,47.2],[20,48.8],[21,50.5],[22,52.1],[23,53.7],[24,55.3],[25,56.9],[26,58.5],[27,60.0],[28,61.5],[29,63.0],[30,64.5],[31,65.9],[32,67.3],[33,68.6],[34,69.9],[35,71.1],[36,72.3],[37,73.4],[38,74.5],[39,75.6],[40,76.7],[41,77.7],[42,78.7],[43,79.6],[44,80.5],[45,81.4],[46,82.2],[47,83.0],[48,83.8],[49,84.5],[50,85.1],[51,85.8],[52,86.5],[53,87.1],[54,87.7],[55,88.3],[56,88.9],[57,89.4],[58,90.0],[59,90.5],[60,91.0],[61,91.5],[62,92.0],[63,92.5],[64,93.0],[65,93.5],[66,93.9],[67,94.3],[68,94.7],[69,95.0],[70,95.3],[71,95.7],[72,96.0],[73,96.2],[74,96.5],[75,96.8],[76,97.0],[77,97.2],[78,97.4],[79,97.6],[80,97.8],[81,98.0],[82,98.2],[83,98.3],[84,98.5],[85,98.6],[86,98.8],[87,98.9],[88,99.1],[89,99.2],[90,99.3],[91,99.4],[92,99.5],[93,99.5],[94,99.6],[95,99.7],[96,99.8],[97,99.8],[98,99.9],[99,99.9],[100,100.0]],

  // Regresión logística multivariable (OR ajustados, IC 95 %)
  oddsRatios: [
    { label: "Hipertensión", or: 2.13, ci: [2.07, 2.20] },
    { label: "Colesterol alto", or: 1.78, ci: [1.74, 1.83] },
    { label: "Sexo masculino", or: 1.29, ci: [1.26, 1.33] },
    { label: "Enfermedad cardíaca", or: 1.25, ci: [1.20, 1.29] },
    { label: "Edad (por grupo)", or: 1.13, ci: [1.13, 1.14] },
    { label: "IMC (por punto)", or: 1.06, ci: [1.06, 1.06] },
    { label: "Sin médico por costo", or: 1.02, ci: [0.97, 1.07], ns: true },
    { label: "Fumador", or: 0.99, ci: [0.96, 1.02], ns: true },
    { label: "Ingreso (por nivel)", or: 0.95, ci: [0.94, 0.96] },
    { label: "Actividad física", or: 0.95, ci: [0.92, 0.98] }
  ],
  pseudoR2: 0.2083
};
