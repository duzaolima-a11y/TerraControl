import AdminLayout from "../../../components/AdminLayout";
import FinanceiroPage from "../../../components/financeiro/FinanceiroPage";

export default function Page() {
  return (
    <AdminLayout title="Financeiro">
      <FinanceiroPage />
    </AdminLayout>
  );
}
