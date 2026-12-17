import useApi from "../hooks/useApi.ts";
import {usePushStore} from "@/store/push";
import i18n from "@/i18n";

const notify = (title: string, body: string) => {
    const push = usePushStore();
    const uuid = crypto.randomUUID();
    push.addNotification({
        notification: {title, body},
        from: "system",
        collapseKey: "",
        messageId: uuid,
    });
    setTimeout(() => {
        push.removeNotification(uuid);
    }, 5000);
};

// Функция открытия двери по id домофона
const openDoor = async (domophoneId: number, doorId?: number) => {
    const { request } = useApi();
    try {
        // Вызов функции request для открытия двери по указанному id
        const result = await request("address/openDoor", { domophoneId, doorId });
        notify(i18n.global.t("addresses.open-success"), i18n.global.t("addresses.open-success-description"));
        return result;
    } catch (error: any) {
        const data = error?.response?.data;
        if (!data?.name || !data?.message) {
            notify(i18n.global.t("addresses.open-error"), i18n.global.t("addresses.open-error-description"));
        }
        throw error;
    }
};

export default openDoor;
