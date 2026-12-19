//src/components/Dashboard/BarCharts.jsx
import React from "react";
import Chart from "react-apexcharts";

const BarChart = ({data, name, categories}) => {
  const barChartDataDailyTraffic = [
    {
        name: name,
        data: [...data],
    }
];
const barChartOptionsDailyTraffic = {
    chart: {
      toolbar: {
        show: false
      }
    },
    tooltip: {
      style: {
        fontSize: "12px",
        fontFamily: undefined
      },
      onDatasetHover: {
        style: {
          fontSize: "12px",
          fontFamily: undefined
        }
      },
      theme: "dark"
    },
    xaxis: {
      categories: [...categories],
      show: false,
      labels: {
        show: true,
        hideOverlappingLabels: false,
        trim: false,
        rotate: 0,
        style: {
          colors: "#A3AED0",
          fontSize: "14px",
          fontWeight: "500"
        }
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      show: false,
      color: "black",
      labels: {
        show: true,
        style: {
          colors: "#CBD5E0",
          fontSize: "14px"
        }
      }
    },
    grid: {
      show: false,
      strokeDashArray: 5,
      yaxis: {
        lines: {
          show: true
        }
      },
      xaxis: {
        lines: {
          show: false
        }
      }
    },
    fill: {
      type: "gradient",
      gradient: {
        type: "vertical",
        shadeIntensity: 1,
        opacityFrom: 0.7,
        opacityTo: 0.9,
        colorStops: [
          [
            {
              offset: 0,
              color: "#4318FF",
              opacity: 1
            },
            {
              offset: 100,
              color: "rgba(67, 24, 255, 1)",
              opacity: 0.28
            }
          ]
        ]
      }
    },
    // Valeurs affichées au-dessus de chaque barre : un niveau à 0 reste donc visible (L1…M2)
    dataLabels: {
      enabled: true,
      offsetY: -22,
      style: { fontSize: "13px", colors: ["#64748b"] },
      background: { enabled: false }
    },
    plotOptions: {
      bar: {
        borderRadius: 10,
        columnWidth: "45%",
        dataLabels: { position: "top" }
      }
    }
  };
    return (
        <Chart
            options={barChartOptionsDailyTraffic}
            series={barChartDataDailyTraffic}
            type="bar"
            width="100%"
            height="100%"
        />
    );
};
export default BarChart;