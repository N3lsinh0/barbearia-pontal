# Barbearia Pontal — app de agendamento

App mobile (só celular, sem layout de site) em arquivo único: `index.html` + `manifest.json` + `logo.png`.

- Serviços sem valores: Corte, Corte + Barba.
- Barbeiros: Adriano, Gustavo, Felipe.
- Segunda a sábado 9h30–20h, segunda até 17h, domingo fechado; slots de 30 min.
- Cliente agenda; horário ocupado ou em pausa some da lista.
- Cada barbeiro tem login próprio, vê só a agenda dele, recebe aviso dentro do
  app (banner + Notification API se autorizar) quando alguém agenda com ele,
  marca cliente manualmente, cancela e bloqueia pausa/almoço do dia.

## Backend

Reutiliza o projeto Firebase do Crafteiro (a config web já está embutida no
`index.html`, igual ao Crafteiro). Coleções novas, prefixadas:

- `barbearia_agendamentos` — { barbeiro, servico, data (AAAA-MM-DD), hora (HH:MM), cliente, origem: cliente|manual, criadoEm }
- `barbearia_pausas` — { barbeiro, data, inicio, fim }
- `barbearia_config` — doc `senhas` com a senha de cada barbeiro

### Senha dos barbeiros (escolha feita)

Senha inicial **1234** para os três. Ao trocar a senha na agenda, o app grava
em `barbearia_config/senhas` (vale em qualquer aparelho) e também guarda uma
cópia no aparelho. Se a regra do Firestore ainda não liberar a coleção, o
login continua funcionando com a senha inicial/local e o app avisa que a
senha nova ficou salva só naquele aparelho. É uma senha simples de balcão,
não é login de verdade do Firebase Auth — serve para separar as agendas.

### Regra do Firestore a adicionar (obrigatório para funcionar)

No console do Firebase (projeto do Crafteiro) → Firestore Database → Regras,
adicionar dentro do `match /databases/{database}/documents`:

```
match /barbearia_agendamentos/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_pausas/{doc} {
  allow read, create, delete: if true;
  allow update: if false;
}
match /barbearia_config/{doc} {
  allow read, write: if true;
}
```

Sem isso, o app mostra erro claro de "permissão negada" ao buscar horários
ou agendar. (Regra aberta porque o cliente agenda sem login, igual ao
modelo atual; se um dia quiserem fechar, dá para migrar para Firebase Auth.)

## Como publicar (quando o Nelsinho autorizar)

1. Criar repositório **privado** novo no GitHub (ex.: `barbearia-pontal`) e
   subir `index.html`, `manifest.json` e `logo.png` na raiz.
2. Na Vercel (mesma conta do Crafteiro), criar projeto novo importando esse
   repositório — sem build, é site estático.
3. Adicionar a regra do Firestore acima.
4. Gerar o APK (TWA/Bubblewrap, igual ao Crafteiro) apontando para o domínio
   da Vercel, com a logo como ícone. Guardar a chave de assinatura.

Nada foi publicado ainda — arquivos só locais em `~/workspace/barbearia-pontal/`.
