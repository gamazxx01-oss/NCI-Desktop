import { SITE_OWNER, phoneLink, whatsappLink } from "@/lib/contact";

/** The "who is responsible and how to reach them" block shared by the legal pages. */
export function LegalContact({ purpose }: { purpose: string }) {
  const { name, email, phone, whatsapp, city } = SITE_OWNER;
  const hasContact = email !== "" || phone !== "" || whatsapp !== "";
  return (
    <>
      <p>
        O responsável pelo GCI Inteligência é <strong>{name}</strong>
        {city !== "" ? `, de ${city}` : ""}.
      </p>
      {hasContact ? (
        <>
          <p>{purpose}</p>
          <ul className="space-y-1">
            {email !== "" ? (
              <li>
                E-mail:{" "}
                <a href={`mailto:${email}`} className="font-medium text-primary underline underline-offset-2">
                  {email}
                </a>
              </li>
            ) : null}
            {phone !== "" ? (
              <li>
                Telefone:{" "}
                <a href={phoneLink(phone)} className="font-medium text-primary underline underline-offset-2">
                  {phone}
                </a>
              </li>
            ) : null}
            {whatsapp !== "" ? (
              <li>
                WhatsApp:{" "}
                <a
                  href={whatsappLink(whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-primary underline underline-offset-2"
                >
                  {whatsapp}
                </a>
              </li>
            ) : null}
          </ul>
        </>
      ) : null}
    </>
  );
}
