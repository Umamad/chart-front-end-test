import { memo, useEffect, useRef } from "react";
import { select, scaleLinear, extent, axisBottom, axisLeft, line } from "d3";
import type { ICharData } from "../../../App";

type SingleLineData = [number, number];

export interface LineChartProps {
  data: ICharData;
}

const LineChart: React.FC<LineChartProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.data.length) return;

    const width = window.innerWidth - 32 * 2;
    const height = window.innerHeight / 2 - 32 * 2;
    const margin = { top: 30, right: 30, bottom: 50, left: 50 };

    const svg = select(svgRef.current);
    svg.selectAll("*").remove();

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const chart = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Check if multi-series (array of values)
    const isMultiSeries = Array.isArray(data.data[0][1]);

    // Process timestamps
    const timestamps = data.data.map((d) => d[0]);
    const xScale = scaleLinear()
      .domain(extent(timestamps) as SingleLineData)
      .range([0, innerWidth]);

    // Process values
    if (!isMultiSeries) {
      // Single series handling
      const singleData = data.data.filter(
        (d) => d[1] !== null
      ) as SingleLineData[];

      console.log(singleData.find((l) => l[0] === null));

      const yScale = scaleLinear()
        .domain(extent(singleData, (v) => v[1]) as SingleLineData)
        .nice()
        .range([innerHeight, 0]);

      // Add axes
      chart
        .append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(axisBottom(xScale));

      chart.append("g").call(axisLeft(yScale));

      // Add line
      const lineGenerator = line<SingleLineData>()
        .x((d) => xScale(d[0]))
        .y((d) => yScale(d[1]));

      chart
        .append("path")
        .datum(singleData as SingleLineData[])
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 0.5)
        .attr("d", lineGenerator);
    } else {
      // Multi-series handling with potential multiple nulls
      const seriesData = data.data as [number, (number | null)[]][];
      const seriesCount = seriesData[0][1].length;

      // Get all non-null values for proper Y scaling
      const allValues = seriesData
        .flatMap((d) => d[1])
        .filter((v) => v !== null) as number[];

      const yScale = scaleLinear()
        .domain(extent(allValues) as SingleLineData)
        .nice()
        .range([innerHeight, 0]);

      // Add axes
      chart
        .append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(axisBottom(xScale));

      chart.append("g").call(axisLeft(yScale));

      // Colors for each series
      const colors = ["blue", "green", "red"];

      // Draw each series
      for (let i = 0; i < seriesCount; i++) {
        const currentSeries = seriesData
          .map(([x, values]) => [x, values[i]] as [number, number | null])
          .filter((d) => d[1] !== null) as [number, number][];

        const lineGenerator = line<[number, number]>()
          .defined((d) => {
            if (Array.isArray(d[1])) {
              return d[1][i] !== null;
            }
            return true;
          })
          .x((d) => xScale(d[0]))
          .y((d) => yScale(d[1]));

        chart
          .append("path")
          .datum(currentSeries)
          .attr("fill", "none")
          .attr("stroke", colors[i])
          .attr("stroke-width", 0.5)
          .attr("d", lineGenerator);
      }
    }
  }, [data]);

  return (
    <div style={{ margin: "2rem 0" }}>
      <h3 style={{ textTransform: "capitalize" }}>{data.title}</h3>
      <svg ref={svgRef} />
    </div>
  );
};

export default memo(LineChart);
