import React from 'react'
import Chart from "react-apexcharts";

const DonutChart = ({data, labels}) => {   
const donutChartOptionsCharts1 = {
    series: [...data],
    labels: [ ...labels],
    colors: ["rgb(30, 27, 75)", "rgb(99, 102, 241)",  "rgb(219, 39, 119)", "rgb(162, 28, 175)", "#f4a6c6"],
    chart: {
        width: "100%"
    },
    states: {
        hover: {
            filter: {
                type: "none"
            }
        }
    },
    legend: {
        show: false
    },
    dataLabels: {
        enabled: false
    },
    hover: { mode: null },
    plotOptions: {
        donut: {
            expandOnClick: false,
            donut: {
                labels: {
                    show: false
                }
            }
        }
    },
    fill: {
        colors: ["rgb(30, 27, 75)", "rgb(99, 102, 241)",  "rgb(219, 39, 119)", "rgb(162, 28, 175)", "#f4a6c6"],
    },
    tooltip: {
        enabled: true,
        theme: "dark"
    }
};
const donutChartDataCharts1 = [...data];
    return (
        <Chart
            options={donutChartOptionsCharts1}
            series={donutChartDataCharts1}
            type="donut"
            width="100%"
            height="100%"
        />
    )
}
export default DonutChart