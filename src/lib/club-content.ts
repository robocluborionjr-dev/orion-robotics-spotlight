// Fixed club content shown to every visitor (read-only site).
import member_georgi from "@/assets/club/member_georgi.jpg.asset.json";
import member_martin from "@/assets/club/member_martin.jpg.asset.json";
import member_valentin from "@/assets/club/member_valentin.jpg.asset.json";
import member_hristiyan from "@/assets/club/member_hristiyan.jpg.asset.json";
import gallery_1 from "@/assets/club/gallery_1.jpg.asset.json";
import gallery_2 from "@/assets/club/gallery_2.jpg.asset.json";
import gallery_3 from "@/assets/club/gallery_3.jpg.asset.json";
import gallery_4 from "@/assets/club/gallery_4.jpg.asset.json";
import gallery_5 from "@/assets/club/gallery_5.jpg.asset.json";
import gallery_6 from "@/assets/club/gallery_6.jpg.asset.json";
import gallery_7 from "@/assets/club/gallery_7.jpg.asset.json";
import gallery_8 from "@/assets/club/gallery_8.jpg.asset.json";
import clubPhoto from "@/assets/club/club_photo.jpg.asset.json";
import competition_1 from "@/assets/club/competition_1.jpg.asset.json";

export type Member = { name: string; role: string; skills: string; photo: string };

export const TEAM: Member[] = [
  { name: "Георги Петров", role: "Тестер", skills: "Изпробва робота на състезателното поле, проверява точността и открива проблеми.", photo: member_georgi.url },
  { name: "Мартин Донев", role: "Стратег и координатор на мисиите", skills: "Анализира мисиите, предлага кои задачи да се комбинират и помага за избора на най-ефективния маршрут.", photo: member_martin.url },
  { name: "Валентин Илиев", role: "Програмист", skills: "Създава програмите за робота, настройва движенията и търси грешки в кода.", photo: member_valentin.url },
  { name: "Християн Николов", role: "Конструктор и дизайнер", skills: "Отговаря за идеите, конструкцията на робота и подобряването на механизмите.", photo: member_hristiyan.url },
];

export const GALLERY: string[] = [gallery_1.url, gallery_2.url, gallery_3.url, gallery_4.url, gallery_5.url, gallery_6.url, gallery_7.url, gallery_8.url];

export const ABOUT_TEXT = "Ние сме RoboClub Orion Jr – екип от ученици от училище „Любен Каравелов“ в град Добрич. Обединява ни интересът към роботиката, технологиите и програмирането. Работим с LEGO SPIKE, като заедно конструираме, програмираме и тестваме нашия робот.\n\nПрез учебната 2025/2026 година участвахме в състезанието „Роботика за България“ и успяхме да се класираме за националните финали. Това беше важно постижение за нас и ни мотивира да продължаваме да се развиваме. Обичаме предизвикателствата, търсим нови решения и не се отказваме, когато нещо не се получава от първия път. Тази година отново сме готови да дадем най-доброто от себе си и да се борим за победата!";

export const ABOUT_PHOTO = clubPhoto.url;

export type Competition = { title: string; place: string; year: string; photo: string };

export const COMPETITIONS: Competition[] = [
  { title: "Роботика За България", place: "Гр. Варна - областен кръг. Гр. София - финал", year: "2025/2026", photo: competition_1.url },
];
