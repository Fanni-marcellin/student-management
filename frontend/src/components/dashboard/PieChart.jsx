import React from 'react'
import Chart from "react-apexcharts";

const PieChart = ({ labels, data }) => {
    const pieChartOptions = {
        labels: [...labels],
        colors: ["rgb(30, 27, 75)", "rgb(99, 102, 241)", "rgb(219, 39, 119)", "rgb(162, 28, 175)", "#f4a6c6"],
        chart: {
            width: "50px"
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
            colors: ["rgb(30, 27, 75)", "rgb(99, 102, 241)", "rgb(219, 39, 119)", "rgb(162, 28, 175)", "#f4a6c6"]
        },
        tooltip: {
            enabled: true,
            theme: "dark"
        }
    };
    const pieChartData = [...data];
    return (
        <Chart
            options={pieChartOptions}
            series={pieChartData}
            type="pie"
            width="100%"
            height="100%"
        />
    );
}
export default PieChart