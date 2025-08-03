import LineChart from "./components/materials/charts/Line.chart";
import chartData from "./data/data.json";

export interface ICharData {
  title: string;
  data: Array<[number, number | null] | [number, Array<number | null>]>;
}

const App = () => {
  return (
    <div style={{ padding: "2rem" }}>
      {(chartData as ICharData[]).map((chart) => (
        <div key={chart.title} style={{ marginBottom: "4rem" }}>
          <LineChart data={chart} />
        </div>
      ))}
    </div>
  );
};

export default App;
