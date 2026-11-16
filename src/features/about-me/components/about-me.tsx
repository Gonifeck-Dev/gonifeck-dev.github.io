import "./about-me.css"
import Button from "@/components/button/button.tsx"
import {useTranslation} from "react-i18next"

const aboutMeInfo = {
    command: "C:\\> whoami.bat",
    name: "Gonzalo Ignacio Fernando Cerda López",
}

function AboutMe() {
    const {t} = useTranslation()
    return (
        <div className="aboutme">
            <p className="aboutme-command">{aboutMeInfo.command}</p>
            <h1 className="aboutme-name">{aboutMeInfo.name}</h1>
            <p className="aboutme-subtitle">{t("about.subtitle")}</p>
            <h2 className="aboutme-role">{t("about.role")}</h2>
            <p className="aboutme-text">{t("about.text")}</p>
            <div className="aboutme-buttons">
                <Button variant="normal" emphasis="primary" label={t("about.downloadCv")}
                        href="/main_fullstack_es.pdf" download/>
                <Button variant="normal" label={t("about.viewProjects")}
                        href="https://github.com/Gonifeck-Dev" newTab/>
                <Button variant="normal" label={t("about.linkedin")}
                        ariaLabel={t("about.linkedinAria")}
                        href="https://www.linkedin.com/in/gonzalofclopez/" newTab/>
                <Button variant="normal" label={t("about.contact")}
                        href="mailto:gonzalo.fclopez@gmail.com"/>
            </div>
        </div>
    )
}

export default AboutMe
