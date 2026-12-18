type ViewExpensesProps = {
  totalUsed: number;
  percentageUsed: number;
  limit: number;
  title: string;
};

const ViewExpenses = ({
  totalUsed,
  percentageUsed,
  limit,
  title,
}: ViewExpensesProps) => {
  const getProgress = (value: number) => Math.min(Math.max(value, 0), 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between gap-2 text-sm">
        <span>{title}</span>
        <span className="font-medium">
          {new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(totalUsed)}
          {" / "}
          {new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL",
          }).format(limit)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all ${
            percentageUsed > 100
              ? "bg-destructive"
              : "bg-primary"
          }`}
          style={{
            width: `${getProgress(percentageUsed)}%`,
          }}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        {percentageUsed.toFixed(0)}% do limite de
        {title} utilizado.
      </p>
    </div>
  );
};

export default ViewExpenses;
