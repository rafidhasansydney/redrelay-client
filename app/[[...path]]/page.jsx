import { notFound } from "next/navigation";
import RedRelay from "../../components/RedRelay";

const routes={
  "":"Blood Donation Network",
  "login":"Log in",
  "register":"Join as a donor",
  "search":"Find blood donors",
  "donation-requests":"Blood donation requests",
  "funding":"Funding",
  "dashboard":"Dashboard",
  "dashboard/profile":"My profile",
  "dashboard/my-donation-requests":"My donation requests",
  "dashboard/create-donation-request":"Create donation request",
  "dashboard/all-blood-donation-request":"All donation requests",
  "dashboard/all-users":"User management",
  "dashboard/contact-inbox":"Contact inbox",
};
function routeTitle(parts=[]){
  const route=parts.join("/");
  if(Object.hasOwn(routes,route))return routes[route];
  if(/^donation-requests\/[a-f0-9]{24}$/i.test(route))return "Blood request details";
  if(/^dashboard\/edit-donation-request\/[a-f0-9]{24}$/i.test(route))return "Edit donation request";
  return null;
}
export async function generateMetadata({params}){
  const title=routeTitle((await params).path||[]);
  return {title:title?title+" | RedRelay":"Page not found | RedRelay"};
}
export default async function Page({params}){
  const path=(await params).path||[];
  if(!routeTitle(path))notFound();
  return <RedRelay/>;
}
