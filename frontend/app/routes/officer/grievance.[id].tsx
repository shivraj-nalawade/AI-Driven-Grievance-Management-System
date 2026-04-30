import { useParams } from "react-router";
import OfficerGrievanceDetail from "../../pages/OfficerGrievanceDetail";

export default function OfficerGrievanceDetailRoute() 
{
  const { id } = useParams();

  return <OfficerGrievanceDetail grievanceId={id} />;
}