import { PagePlan } from "../components/PagePlan";

export function MatchPage() {
  return (
    <PagePlan
      title="Підбір тварини"
      stage={4}
      items={[
        "анкета: житло, спосіб життя, досвід, діти, інші тварини, побажання",
        "відсоток сумісності з кожною твариною",
        "пояснення, чому тварина підходить",
      ]}
    />
  );
}
