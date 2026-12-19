import React from 'react'
import Chart from "react-apexcharts";

const lineChartOptionsProjectStatus = { 
    chart: {
        toolbar: {
            show: false
        },
        dropShadow: {
            enabled: true,
            top: 13,
            left: 0,
            blur: 10,
            opacity: 0.1,
            color: "#4318FF"
        }
    },
    colors: ["#4318FF"],
    markers: {
        size: 5,
        colors: "white",
        strokeColors: "#4318FF",
        strokeWidth: 2,
        strokeOpacity: 0.9,
        strokeDashArray: 0,
        fillOpacity: 1,
        discrete: [],
        shape: "circle",
        radius: 2,
        offsetX: 0,
        offsetY: 0,
        showNullDataPoints: true
    },
    tooltip: {
        theme: "dark"
    },
    // Chaque niveau (L1…M2) garde un point et sa valeur, même à 0
    dataLabels: {
        enabled: true,
        offsetY: -8,
        style: { fontSize: "12px", colors: ["#64748b"] },
        background: { enabled: false }
    },
    stroke: {
        curve: "smooth",
        type: "gradient"
    },
    xaxis: {
        categories: [],
        labels: {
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
        show: false
    },
    legend: {
        show: false
    },
    dropShadow: {
        enabled: true,
        top: 0,
        left: 0,
        blur: 3,
        opacity: 0.5
    },
    grid: {
        show: false,
        column: {
            colors: ["transparent"], // takes an array which will be repeated on columns
            opacity: 0.5
        }
    }
};



// Les données viennent maintenant des props (avant : valeurs écrites en dur)
const LineChart = ({ data = [], name = "", categories = [] }) => {
    const options = {
        ...lineChartOptionsProjectStatus,
        xaxis: { ...lineChartOptionsProjectStatus.xaxis, categories: [...categories] },
        yaxis: { show: false, min: 0, forceNiceScale: true }
    };
    return (
        <Chart
            options={options}
            series={[{ name, data: [...data] }]}
            type="area"
            width="100%"
            height="100%"
        />
    );
};

export default LineChart