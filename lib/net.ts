// Redes sem IPv6 funcional fazem o fetch do Node ficar pendurado até o timeout. Preferir IPv4 evita isso.
import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");
