import { Form, useLoaderData, redirect, useNavigate } from "react-router-dom";
import { updateContact } from "../contacts";

const PHONE_LABELS = ["Mobile", "Home", "Work"];

export default function EditContact() {
  const { contact } = useLoaderData();
  const navigate = useNavigate();
  const phones = contact?.phones ?? [];

  return (
    <Form method="post" id="contact-form">
      <p>
        <span>Name</span>
        <input
          placeholder="First"
          aria-label="First name"
          type="text"
          name="first"
          defaultValue={contact?.first}
        />
        <input
          placeholder="Last"
          aria-label="Last name"
          type="text"
          name="last"
          defaultValue={contact?.last}
        />
      </p>

      <fieldset id="phone-fields">
        <legend>Phone numbers</legend>
        {[0, 1, 2].map((i) => (
          <div className="phone-row" key={i}>
            <select
              name={`phoneLabel${i}`}
              defaultValue={phones[i]?.label ?? PHONE_LABELS[i]}
            >
              {PHONE_LABELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <input
              type="tel"
              name={`phoneNumber${i}`}
              placeholder="+91 98765 43210"
              defaultValue={phones[i]?.number ?? ""}
            />
          </div>
        ))}
      </fieldset>

      <label>
        <span>Twitter</span>
        <input
          type="text"
          name="twitter"
          placeholder="@jack"
          defaultValue={contact?.twitter}
        />
      </label>
      <label>
        <span>Avatar URL</span>
        <input
          placeholder="https://example.com/avatar.jpg"
          aria-label="Avatar URL"
          type="text"
          name="avatar"
          defaultValue={contact?.avatar}
        />
      </label>
      <label>
        <span>Notes</span>
        <textarea name="notes" defaultValue={contact?.notes} rows={6} />
      </label>
      <p>
        <button type="submit">Save</button>
        <button type="button" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </p>
    </Form>
  );
}

export async function action({ request, params }) {
  const formData = await request.formData();
  const raw = Object.fromEntries(formData);

  const phones = [0, 1, 2]
    .map((i) => ({
      label: raw[`phoneLabel${i}`],
      number: raw[`phoneNumber${i}`]?.trim(),
    }))
    .filter((p) => p.number); // drop empty rows

  const {
    phoneLabel0,
    phoneNumber0,
    phoneLabel1,
    phoneNumber1,
    phoneLabel2,
    phoneNumber2,
    ...updates
  } = raw;

  await updateContact(params.contactId, { ...updates, phones });
  return redirect(`/contacts/${params.contactId}`);
}
